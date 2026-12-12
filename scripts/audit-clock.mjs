#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import ts from 'typescript'
import { walkFiles } from './audit/files.mjs'
import { layer } from './audit/project.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'

/**
 * Le domaine ne lit pas l'heure : on la lui donne.
 *
 * ── La règle, et pourquoi elle n'était vérifiée par personne ─────────────
 *
 * `CLAUDE.md` l'écrit depuis le début : « Core functions never read a clock.
 * `now` is a dependency or a parameter. This is what makes "the balance goes
 * negative on 14 March" testable to the day. »
 *
 * `audit:architecture` tient les frontières du domaine sur 729 fichiers — les
 * cadriciels, les pilotes de base, les imports interdits — mais il ne regarde
 * pas l'horloge. La règle la plus citée du fichier de doctrine n'avait donc
 * aucun garde, et quatre sites l'avaient déjà enfreinte.
 *
 * ── Ce que ça coûte ──────────────────────────────────────────────────────
 *
 * Une fonction qui lit l'heure ne se teste pas : elle rend un résultat
 * différent selon le jour où la suite tourne. `buildings.service` refuse une
 * année de construction supérieure à l'année COURANTE — ce test passe en
 * décembre et devient faux en janvier, sans qu'une ligne ait changé. Et
 * `reference.rules` compose une référence de document avec l'année lue au vol :
 * la même entrée produit deux références selon la date d'exécution.
 *
 * ── Les deux exclusions, et pourquoi elles ne sont pas des trous ─────────
 *
 * Mesuré d'abord : 7 sites, dont **3 faux**. Les deux exclusions ci-dessous
 * les retirent, et elles seules.
 *
 * **Une valeur par défaut d'horloge injectée** — `private readonly now:
 * () => Date = () => new Date()`. C'est le patron CORRECT, pas la faute : la
 * dépendance existe, elle est remplaçable en test, et le défaut n'est là que
 * pour l'appelant de production. Le signaler apprendrait à contourner le garde.
 *
 * **Une mesure de DURÉE** — `const start = Date.now()` puis `Date.now() -
 * start`. Ce n'est pas lire l'heure au sens de la règle : c'est chronométrer.
 * Aucun paramètre `now` ne peut remplacer ça, et le résultat ne décide de rien
 * dans le domaine — il part dans une métrique.
 *
 * ── Un cliquet, pas un seuil ─────────────────────────────────────────────
 *
 * Les quatre sites restants sont de vraies fautes, mais les corriger change
 * quatre signatures et tous leurs appelants. Ils sont donc consignés comme
 * dette : on peut les modifier, aucun CINQUIÈME ne les rejoint. C'est le
 * patron d'`audit:language` et de ses 608 identifiants.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Une horloge lue INDIRECTEMENT : une fonction utilitaire importée qui, elle,
 * appelle `new Date()`. Le garde lit des appels littéraux, pas un graphe
 * d'appels. Il ne voit pas non plus `performance.now()`, ni une horloge lue
 * hors du domaine — un adaptateur a le droit, c'est même son rôle.
 */

const BASELINE = 'scripts/clock-baseline.json'

/** Le nœud est-il la valeur par défaut d'un paramètre ou d'une propriété ? */
function isDefaultValue(node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isParameter(parent) || ts.isPropertyDeclaration(parent)) return parent.initializer !== undefined
    if (ts.isCallExpression(parent) && parent !== node.parent) return false
    if (ts.isBlock(parent)) return false
  }
  return false
}

/** La fonction englobante chronomètre-t-elle une durée ? */
function measuresDuration(node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    const body =
      (ts.isFunctionDeclaration(parent) ||
        ts.isMethodDeclaration(parent) ||
        ts.isArrowFunction(parent) ||
        ts.isFunctionExpression(parent)) &&
      parent.body
    if (!body) continue
    let found = false
    const scan = (child) => {
      if (
        ts.isBinaryExpression(child) &&
        child.operatorToken.kind === ts.SyntaxKind.MinusToken &&
        /Date\.now\s*\(\s*\)/.test(child.getText())
      ) {
        found = true
      }
      ts.forEachChild(child, scan)
    }
    scan(body)
    return found
  }
  return false
}

/** L'appel lit-il l'heure courante ? `new Date()` sans argument, ou `Date.now()`. */
function readsTheClock(node) {
  if (ts.isNewExpression(node)) {
    return (
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'Date' &&
      (node.arguments?.length ?? 0) === 0
    )
  }
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
    return (
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === 'Date' &&
      node.expression.name.text === 'now'
    )
  }
  return false
}

const counts = {}
const findings = {}
let files = 0

for (const file of walkFiles(layer('domain'), { extensions: ['.ts'] })) {
  files++
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const key = relative(process.cwd(), file)

  const visit = (node) => {
    if (readsTheClock(node) && !isDefaultValue(node) && !measuresDuration(node)) {
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1
      ;(findings[key] ??= []).push(`L${line}  ${node.getText().slice(0, 40)}`)
      counts[key] = { clock: (counts[key]?.clock ?? 0) + 1 }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}

/* Un audit vert sur zéro fichier est le faux vert le plus courant qui soit. */
if (files === 0) {
  console.error("✗ Aucun fichier de domaine lu — le profil est-il à jour ?")
  process.exit(1)
}

const total = Object.values(counts).reduce((sum, row) => sum + row.clock, 0)

reportAndRatchet({
  title: "⏱️  Horloge — le domaine ne lit pas l'heure, on la lui donne",
  script: 'audit:clock',
  baseline: BASELINE,
  counts,
  detail: (file) => findings[file] ?? [],
  summary: `${total} lecture(s) d'horloge dans ${files} fichiers de domaine`,
  onGrowth:
    "Une fonction qui lit l'heure rend un résultat différent selon le JOUR où la\n" +
    "  suite tourne : le test passe en décembre et ment en janvier. Prenez `now`\n" +
    '  en paramètre, ou injectez une horloge — le patron est dans\n' +
    '  `tracking.service`, avec sa valeur par défaut.',
})
