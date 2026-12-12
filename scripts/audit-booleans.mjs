#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript'
import { walkFiles, sfcScript } from './audit/files.mjs'
import { layer } from './audit/project.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'

/**
 * Un booléen se lit comme une QUESTION, ou il ne se lit pas.
 *
 * ── Ce que la règle empêche ──────────────────────────────────────────────
 *
 * `open`, `close`, `empty` : trois props de ce dépôt, et trois VERBES autant
 * que trois adjectifs. Lire `close` ne dit pas si le composant *décrit* un
 * état fermé ou s'il *demande* de fermer. `manageUser(actor, target)` dans un
 * `if` se lit comme un ordre alors que c'est une question — et cette
 * signature-là a déjà eu son défaut, ses deux arguments étant intervertibles.
 *
 * Le préfixe lève l'ambiguïté à la lecture, sans ouvrir le fichier d'en face.
 *
 * ── Pourquoi SANS PITIÉ, et pas « sauf les adjectifs » ───────────────────
 *
 * La version nuancée a été écrite d'abord, puis mesurée : « un adjectif ou un
 * participe se passe de préfixe, un nom ou un verbe non ». Sur les 18 props
 * nues du dépôt, l'heuristique mécanique correspondante — accepter les
 * suffixes `-able`, `-ible`, `-ed`, `-ing` — criait faux **6 fois sur 8**.
 * Elle rougissait sur `open`, `plain`, `empty`, `multiline`, `bare`,
 * `vatExempt`, tous adjectifs sans suffixe reconnaissable. Distinguer un
 * adjectif d'un verbe demande une analyse grammaticale que ce dépôt n'a pas,
 * et un audit qui crie faux cesse d'être lu.
 *
 * C'est le retournement d'`audit:language`, à l'identique. Sa première version
 * tenait un dictionnaire de mots français « suspects » : elle en connaissait
 * UN sur seize, et son vert mentait depuis des mois. Une liste par EXCEPTION
 * n'a pas d'angle mort — ce qu'elle ne connaît pas, elle le signale. La porte
 * unique est `data/boolean-naming-exceptions.txt`.
 *
 * ── Le bénéfice n'existe qu'à 100 % ──────────────────────────────────────
 *
 * Quand TOUS les booléens sont préfixés, un nom nu dit immédiatement « ceci
 * n'est pas un booléen ». C'est l'information que la convention mixte détruit,
 * et elle ne se récupère pas à 75 %.
 *
 * ── L'objection de la position d'attribut, et sa réponse ─────────────────
 *
 * `<BaseButton is-editable>` se lit moins bien que `<BaseButton editable>`, et
 * HTML écrit ses propres booléens nus (`disabled`, `readonly`, `open`). Vrai —
 * et `with` est dans la liste des préfixes pour exactement ça : `withHeader`,
 * `withBorder` se lisent parfaitement en attribut. Le préfixe d'attribut
 * existe ; il n'y avait qu'à le choisir.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Le type INFÉRÉ. Un `const done = list.every(…)` est un booléen que
 * TypeScript connaît et que ce script ne voit pas : il lit les annotations et
 * les littéraux, jamais le vérificateur de types. Élargir demanderait un
 * programme TypeScript complet par fichier — quelques secondes au lieu de
 * quelques dixièmes, donc un contrôle qu'on finirait par sortir du plancher.
 * Ce qu'il attrape est déclaré, et c'est la majorité.
 *
 * Il ne juge pas non plus le SENS : `isFoo` passe même si `foo` n'est pas un
 * booléen. Le préfixe est une promesse de forme, pas de vérité.
 */

const PREFIXES = ['is', 'has', 'can', 'should', 'will', 'was', 'does', 'with']
const BASELINE = 'scripts/booleans-baseline.json'
const EXCEPTIONS = 'scripts/data/boolean-naming-exceptions.txt'

const wellNamed = new RegExp(`^(${PREFIXES.join('|')})([A-Z0-9_]|$)`)

const exceptions = new Set(
  readFileSync(join(process.cwd(), EXCEPTIONS), 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
)

/** Le type écrit est-il `boolean`, ou une union de littéraux booléens ? */
function isBooleanType(node) {
  if (!node) return false
  const text = node.getText().replace(/\s/g, '')
  return /^(boolean|true|false)(\|(boolean|true|false|undefined|null))*$/.test(text)
}

/** L'initialisateur est-il un littéral booléen — `ref(false)`, `= true` ? */
function isBooleanLiteral(node) {
  if (!node) return false
  if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword) return true
  /* `ref(false)` et `shallowRef(true)` : le booléen est dans l'appel. */
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && /^(ref|shallowRef)$/.test(node.expression.text)) {
    return isBooleanLiteral(node.arguments[0])
  }
  return false
}

const findings = {}
const counts = {}
let files = 0
let booleans = 0

for (const file of walkFiles([...layer('display'), ...layer('domain'), ...layer('adapters')], {
  extensions: ['.ts', '.vue'],
})) {
  const script = file.endsWith('.vue')
    ? sfcScript(file)
    : { code: readFileSync(file, 'utf8'), lineOffset: 0 }
  if (!script) continue
  files++

  const source = ts.createSourceFile(file, script.code, ts.ScriptTarget.Latest, true)
  const key = relative(process.cwd(), file)
  const lineOf = (node) => source.getLineAndCharacterOfPosition(node.getStart()).line + 1 + script.lineOffset

  const record = (name, node, kind) => {
    booleans++
    if (wellNamed.test(name) || exceptions.has(name)) return
    ;(findings[key] ??= []).push(`L${lineOf(node)} ${kind} \`${name}\``)
    counts[key] = { unprefixed: (counts[key]?.unprefixed ?? 0) + 1 }
  }

  const visit = (node) => {
    /* Une fonction dont le type de retour ANNONCÉ est booléen. */
    if (
      (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isMethodSignature(node)) &&
      node.name &&
      isBooleanType(node.type)
    ) {
      record(node.name.getText(), node, 'fonction')
    }

    /* Une propriété de type, d'interface, ou d'un littéral `defineProps<{…}>`. */
    if (ts.isPropertySignature(node) && node.name && isBooleanType(node.type)) {
      record(node.name.getText().replace(/^["']|["']$/g, ''), node, 'propriété')
    }

    /* Une liaison : par son type écrit, par son littéral, ou par une flèche
       dont le retour est annoncé booléen. */
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      const arrowReturnsBoolean =
        node.initializer &&
        (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)) &&
        isBooleanType(node.initializer.type)
      if (isBooleanType(node.type) || isBooleanLiteral(node.initializer) || arrowReturnsBoolean) {
        record(node.name.text, node, arrowReturnsBoolean ? 'fonction' : 'liaison')
      }
    }

    ts.forEachChild(node, visit)
  }
  visit(source)
}

/* Un audit vert sur zéro fichier est le faux vert le plus courant qui soit. */
if (files === 0) {
  console.error("✗ Aucun fichier lu — les couches du profil sont-elles les bonnes ?")
  process.exit(1)
}

const unprefixed = Object.values(counts).reduce((total, row) => total + row.unprefixed, 0)

reportAndRatchet({
  title: '🔤 Booléens — un nom qui ne se lit pas comme une question',
  script: 'audit:booleans',
  baseline: BASELINE,
  counts,
  detail: (file) => findings[file] ?? [],
  summary:
    `${unprefixed} booléen(s) sans préfixe sur ${booleans} déclarés, ` +
    `dans ${files} fichiers — préfixes admis : ${PREFIXES.join(', ')}`,
  onGrowth:
    `Un booléen commence par ${PREFIXES.slice(0, 4).join(', ')}… — sinon on ne sait pas,\n` +
    "  en le lisant, si c'est un état ou un ordre : `close` est un verbe autant\n" +
    "  qu'un adjectif. Renommer avec `node scripts/rename-identifiers.mjs`, jamais\n" +
    `  par chercher-remplacer. Une exception légitime va dans ${EXCEPTIONS},\n` +
    '  avec sa raison — et il n’y a pas d’autre porte.',
})
