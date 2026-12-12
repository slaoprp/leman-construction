import fs from 'fs'
import path from 'path'
import ts from 'typescript'

/**
 * Renomme des identifiants par l'AST, et par lui seul.
 *
 * ── Pourquoi pas une expression régulière ─────────────────────────────────
 *
 * On a essayé, et ça a coûté cher. Un `\bsolde\b` global massacre les
 * commentaires, qui sont en français dans tout ce dépôt. On a donc masqué
 * commentaires et chaînes avant de remplacer — et ça a marché sur les cas
 * simples, puis ça s'est désynchronisé sur un littéral gabarit multiligne :
 * une interpolation renommée, la suivante non, et au passage
 * `'Ce lien est valable 1 heure'` devenu `'Ce link est valable 1 heure'` dans
 * un courriel adressé à des clients.
 *
 * Le scanner de TypeScript, lui, ne se désynchronise pas : c'est son métier.
 * Il rend la position EXACTE de chaque jeton et son genre. On ne réécrit que
 * les intervalles marqués `Identifier`, de la fin vers le début pour que les
 * décalages ne s'accumulent pas. Un commentaire n'est pas un identifiant ; le
 * texte d'une chaîne non plus. Il n'y a plus rien à deviner.
 *
 * ── Le renommage est UNIFORME, forme raccourcie comprise ─────────────────
 *
 * `{ corps }` devient `{ body }`, clé et valeur ensemble — c'est ce que
 * « raccourci » veut dire. Ce serait dangereux si la table portait des noms
 * venus du dehors : renommer la clé changerait la propriété lue. Elle ne
 * contient que des mots FRANÇAIS, qu'aucune bibliothèque n'emploie, et le
 * typecheck complet ferme le cas résiduel.
 *
 *   node scripts/rename-identifiers.mjs table.json apps packages
 */

/**
 * `Object.create(null)` et pas un objet littéral — la première version a
 * réécrit `b.toString(16)` en `b.function toString() { [native code] }(16)`.
 *
 * `JSON.parse` rend un objet doté d'`Object.prototype` : `TABLE['toString']`
 * y répond donc la méthode héritée, qui est vérité. Tout identifiant nommé
 * `toString`, `valueOf`, `constructor` ou `hasOwnProperty` était remplacé par
 * le code source de la fonction correspondante. Une table de correspondance
 * doit être un dictionnaire NU, sans héritage.
 */
const TABLE = Object.assign(Object.create(null), JSON.parse(fs.readFileSync(process.argv[2], 'utf-8')))
const TARGETS = process.argv.slice(3)

const IGNORED = new Set([
  'node_modules', 'dist', 'build', 'coverage', '.output', '.nuxt', 'android', 'ios', 'src-tauri',
])

function files(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED.has(e.name) || e.name.startsWith('.')) continue
    const filePath = path.join(dir, e.name)
    if (e.isDirectory()) files(filePath, out)
    else if (/\.(ts|tsx|vue|mjs)$/.test(e.name) && !e.name.endsWith('.d.ts')) out.push(filePath)
  }
  return out
}

/**
 * Les identifiants d'un fragment. `offset` replace les positions dans le
 * fichier complet — un `.vue` fait analyser son `<script>` seul, mais les
 * intervalles doivent viser le fichier.
 */
function replacements(code, offset = 0) {
  const source = ts.createSourceFile('x.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found = []

  const visit = (node) => {
    if (ts.isIdentifier(node) && TABLE[node.text] !== undefined) {
      found.push({
        start: node.getStart(source) + offset,
        end: node.getEnd() + offset,
        text: TABLE[node.text],
      })
    }
    ts.forEachChild(node, visit)
  }

  visit(source)
  return found
}

/** Dans un `<template>` Vue : les `{{ … }}` et la valeur des attributs liés. */
function templateReplacements(src, templateStart) {
  const found = []
  const tpl = src.slice(templateStart)

  for (const m of tpl.matchAll(/\{\{([\s\S]+?)\}\}/g)) {
    found.push(...replacements(m[1], templateStart + m.index + 2))
  }
  for (const m of tpl.matchAll(/((?::|v-[\w:.-]+|@)[\w:.-]*\s*=\s*")([^"]*)(")/g)) {
    found.push(...replacements(m[2], templateStart + m.index + m[1].length))
  }

  /*
   * Le NOM des attributs aussi, pas seulement leur valeur.
   *
   * Renommer la prop `chargement` en `loading` DANS le composant sans toucher
   * aux `:chargement="…"` de ses appelants laisse un composant qui ne reçoit
   * plus rien — et Vue ne s'en plaint qu'à l'exécution. C'est le typecheck du
   * back-office qui l'a attrapé, mais il ne fallait pas compter dessus.
   *
   * On ne renomme que les noms présents dans la table, c'est-à-dire des mots
   * français : aucun attribut HTML standard n'en porte.
   */
  for (const m of tpl.matchAll(/(\s)(:?)([\w-]+)(\s*=\s*")/g)) {
    const name = m[3]
    if (TABLE[name] === undefined) continue
    const start = templateStart + m.index + m[1].length + m[2].length
    found.push({ start, end: start + name.length, text: TABLE[name] })
  }

  /*
   * Les BALISES de composants — `<EtatEcran … />` et sa fermeture.
   *
   * Renommer le composant et son import sans toucher aux balises laisse un
   * import inutilisé et une balise inconnue, que Vue rend en élément HTML
   * silencieusement. Seuls les noms capitalisés sont considérés : un `<div>`
   * n'est pas un composant.
   */
  for (const m of tpl.matchAll(/<\/?([A-Z][\w.]*)/g)) {
    const name = m[1]
    if (TABLE[name] === undefined) continue
    const start = templateStart + m.index + m[0].length - name.length
    found.push({ start, end: start + name.length, text: TABLE[name] })
  }

  return found
}

function processFile(filePath) {
  const src = fs.readFileSync(filePath, 'utf-8')
  const found = []

  if (filePath.endsWith('.vue')) {
    for (const m of src.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
      found.push(...replacements(m[1], m.index + m[0].indexOf(m[1])))
    }
    const tpl = src.indexOf('<template>')
    if (tpl !== -1) found.push(...templateReplacements(src, tpl))
  } else {
    found.push(...replacements(src))
  }

  if (found.length === 0) return 0

  /*
   * Le renommage ne doit pas créer de COLLISION.
   *
   * `journal` → `logger` a produit `const logger = logger()` dans un test :
   * une déclaration qui se référence elle-même, et un `ReferenceError` à
   * l'exécution. Le compilateur ne l'avait pas vu — le fichier était un test,
   * que `tsconfig.json` exclut.
   *
   * On refuse donc de réécrire vers un nom que le fichier emploie déjà, et on
   * le DIT : c'est à l'auteur de la table de choisir un autre mot, pas à
   * l'outil de deviner.
   */
  const already = new Set()
  const scan = (code) => {
    const source = ts.createSourceFile('x.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const walk = (node) => {
      if (ts.isIdentifier(node)) already.add(node.text)
      ts.forEachChild(node, walk)
    }
    walk(source)
  }
  scan(filePath.endsWith('.vue') ? (src.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '') : src)

  const collisions = [...new Set(found.map((f) => f.text))].filter((t) => already.has(t))
  if (collisions.length) {
    console.error(`✗ ${filePath} — collision : ${collisions.join(', ')} existe déjà. Rien réécrit.`)
    return 0
  }

  /* De la FIN vers le DÉBUT : sinon chaque réécriture décale les suivantes. */
  found.sort((a, b) => b.start - a.start)
  let out = src
  for (const t of found) out = out.slice(0, t.start) + t.text + out.slice(t.end)

  fs.writeFileSync(filePath, out)
  return found.length
}

let total = 0
let touched = 0
const toRead = TARGETS.flatMap((c) => (fs.statSync(c).isDirectory() ? files(c) : [c]))
for (const f of toRead) {
  const n = processFile(f)
  if (n) { total += n; touched += 1 }
}
console.log(`${total} identifiants réécrits dans ${touched} fichiers (sur ${toRead.length} lus)`)
