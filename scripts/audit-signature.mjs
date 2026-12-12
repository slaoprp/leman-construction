#!/usr/bin/env node
import { relative } from 'node:path'
import ts from 'typescript'
import { walkFiles, sfcScript } from './audit/files.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'
import { layer } from './audit/project.mjs'

/**
 * Deux arguments qu'on peut intervertir sans que rien ne rougisse.
 *
 * ── La règle, et pourquoi elle n'est pas « toujours un objet » ───────────
 *
 * L'idée de départ était : toute fonction prend un objet destructuré,
 * `toHtml({ div, span })`, pour rester extensible sans casser ses appelants.
 * La mesure a déplacé la borne deux fois.
 *
 * « Toujours » : sur 1795 fonctions nommées du dépôt, **1342 (75 %) ont zéro
 * ou un paramètre**. `requireDay({ value })`, `daysInMonth({ year, month })` —
 * on réécrit mille signatures pour n'en sécuriser aucune, et l'audit rougit
 * partout dès le premier jour.
 *
 * « Sauf les booléens » : l'exception épargne **3 fonctions**, et elle vise
 * exactement les 8 appels du dépôt (sur 10 363) où un argument est
 * illisible — `add(e.category, e.amountCents, true)` contre
 * `add(p.category, p.amountCents, false)`, à deux lignes d'écart, qui décident
 * si des centimes tombent dans le réalisé ou dans le prévu. Le booléen est le
 * paramètre qui a le PLUS besoin d'être nommé.
 *
 * « À partir de deux paramètres » : 244 fonctions. Mais **199 d'entre elles
 * (82 %) ont des types tous distincts** — les intervertir ne compile pas, le
 * compilateur est déjà le garde-fou, et un cliquet là-dessus n'imposerait que
 * du goût.
 *
 * Ce qui reste est la borne juste, et c'est bien « à partir de deux
 * paramètres » — deux paramètres **du même type**. Là, et seulement là, il n'y
 * a aucun garde : `monthGrid(month, year)` compile, `formatRef(scheme, 3,
 * 2026)` compile, et :
 *
 *     canManageUser(actor: AccessSubject, target: AccessSubject)
 *
 * dont le test dit tout — `canManageUser(owner, admin)` vaut `true`,
 * `canManageUser(admin, owner)` vaut `false`. L'ordre porte l'intégralité de
 * la décision d'autorisation, et rien au point d'appel ne le retient.
 *
 * ── Ce qu'il ne compte pas, et pourquoi ─────────────────────────────────
 *
 * Une fonction **passée en rappel** est exemptée : `compare(a, b)` d'un tri,
 * `set(key, value)` donné à un composant. Ce n'est pas l'auteur qui décide de
 * la forme de ses arguments, c'est celui qui l'appelle — exiger un objet là
 * casserait l'appel. La liste des noms passés en argument quelque part dans le
 * dépôt sert d'exemption, et le nombre d'exemptés est imprimé : un vert ne
 * doit pas pouvoir venir d'une exemption qui aurait tout avalé.
 *
 * Il ne lit que les fonctions NOMMÉES et déclarées (`function f()`). Une
 * fonction fléchée anonyme n'a pas d'appelant à distance, et sa forme se relit
 * dans les trois lignes qui l'entourent.
 *
 * ── Cliquet, pas seuil ──────────────────────────────────────────────────
 *
 * Les signatures existantes sont consignées comme dette dans
 * `scripts/signature-baseline.json` — c'est le patron d'`audit:language`, qui
 * a démarré sur 608 identifiants sans en réécrire un seul le premier jour. On
 * interdit la CROISSANCE ; on solde ligne à ligne, et une baisse non
 * enregistrée échoue aussi, sinon rien n'empêche d'y revenir demain.
 */

/**
 * Les signatures qui gardent deux paramètres du même type, et pourquoi.
 *
 * Une liste NOMMÉE, comme le `DEBT` d'`audit-structure` : retirer une ligne est
 * la façon de solder, et l'audit exige alors que la signature ait vraiment
 * changé. Un motif générique aurait laissé passer tout ce qui lui ressemble.
 *
 * Deux raisons seulement sont recevables ici, et aucune n'est « c'est
 * pénible » : la fonction est SYMÉTRIQUE — intervertir ses arguments donne le
 * même résultat, il n'y a donc rien à attraper — ou sa forme est IMPOSÉE par
 * un appelant qu'on n'écrit pas.
 */
const DECLARED = []

/* Les racines viennent du profil (`.claude/project.json`) : ce garde-fou ne
   connaît que des RÔLES, et change de dépôt sans être rouvert. */
const roots = [...layer('display'), ...layer('domain'), ...layer('adapters'), ...layer('server')]
/* Les couches se recouvrent (le domaine du serveur vit DANS le serveur) : une
   racine contenue dans une autre ferait lire ses fichiers deux fois. */
const SCANNED = roots.filter(
  (root, index) => !roots.some((other, j) => j !== index && root !== other && root.startsWith(`${other}/`)) && roots.indexOf(root) === index
)
const BASELINE = 'scripts/signature-baseline.json'

const sources = []
for (const file of walkFiles(SCANNED)) {
  const script = sfcScript(file)
  if (!script) continue
  sources.push({
    file: relative(process.cwd(), file),
    offset: script.lineOffset,
    ast: ts.createSourceFile(file, script.code, ts.ScriptTarget.Latest, true),
  })
}

/**
 * Les noms passés en argument quelque part — donc appelés par quelqu'un
 * d'autre, qui impose la forme. Relevé sur TOUT le dépôt avant de juger un
 * seul fichier : une fonction déclarée ici peut être donnée en rappel ailleurs.
 */
const passedAsCallback = new Set()
for (const { ast } of sources) {
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      for (const argument of node.arguments) {
        if (ts.isIdentifier(argument)) passedAsCallback.add(argument.text)
      }
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(ast, visit)
}

let exempted = 0
let settled = 0
const labels = {}
const counts = {}
for (const { file, offset, ast } of sources) {
  const found = []
  const visit = (node) => {
    if (ts.isFunctionDeclaration(node) && node.name && node.body && node.parameters.length >= 2) {
      const types = node.parameters.map((parameter) =>
        parameter.type ? parameter.type.getText().replace(/\s+/g, ' ') : '?'
      )
      if (new Set(types).size < types.length) {
        const declared = DECLARED.some(
          (entry) => entry.file === file && entry.name === node.name.text
        )
        if (declared) settled += 1
        else if (passedAsCallback.has(node.name.text)) exempted += 1
        else {
          const line = ast.getLineAndCharacterOfPosition(node.getStart()).line + 1 + offset
          found.push(`${String(line).padStart(4)}  ${node.name.text}(${types.join(', ')})`)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(ast, visit)
  if (found.length) {
    labels[file] = found
    counts[file] = { transposable: found.length }
  }
}

/* Une liste d'exceptions qui grossit sans qu'on la lise redevient un motif
   générique : le compte des déclarées doit correspondre, sinon une ligne de
   DECLARED ne désigne plus rien et personne ne s'en aperçoit. */
if (settled !== DECLARED.length) {
  console.error(
    `✗ ${DECLARED.length} signature(s) déclarées, ${settled} retrouvée(s) : une ligne de DECLARED\n` +
      `  ne correspond plus à rien. Si la dette est soldée, retirez la ligne.`
  )
  process.exit(1)
}

const total = Object.values(counts).reduce((sum, record) => sum + record.transposable, 0)
reportAndRatchet({
  title: '🔀 Signatures — deux arguments qu’on peut intervertir',
  script: 'audit:signature',
  baseline: BASELINE,
  counts,
  detail: (file) => labels[file],
  summary: `Total : ${total} signature(s) · ${settled} déclarée(s) · ${exempted} exemptée(s) (passées en rappel)`,
  onGrowth:
    'Une nouvelle signature laisse intervertir deux arguments du même type.\n' +
    '  Nommez-les — un objet destructuré, ou deux types de domaine distincts.',
})
