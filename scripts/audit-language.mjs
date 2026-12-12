import fs from 'fs'
import path from 'path'
import ts from 'typescript'

/**
 * L'audit de langue : chaque IDENTIFIANT est-il écrit en anglais ?
 *
 * Les commentaires, eux, sont en français par choix, et ce contrôle ne les
 * regarde pas — ni le contenu des chaînes. Ce qu'on cherche est le nom des
 * choses : fonctions, méthodes, variables, types, propriétés.
 *
 * ── Il cherchait le français ; il exige l'anglais ─────────────────────────
 *
 * La première version tenait un lexique de mots FRANÇAIS, écrit à la main, et
 * signalait ce qui s'y trouvait. Le raisonnement était bon — « détecter le
 * français produit des faux positifs, une liste explicite se relit » — et le
 * résultat ne l'était pas : une liste par omission n'attrape que les mots que
 * quelqu'un a pensé à écrire.
 *
 * Mesuré le 7 septembre 2026, sur seize mots français manifestement présents
 * dans le code (`resultat`, `adresse`, `bouton`, `texte`, `actif`, `entete`,
 * `nom`, `methode`, `reponse`, `titulaire`, `courriel`…), le lexique en
 * connaissait UN. L'audit était vert parce que son dictionnaire était presque
 * vide, pas parce que le code était anglais. `seDeconnecter()` vivait dans la
 * barre latérale depuis des mois.
 *
 * La logique est donc renversée. On ne cherche plus une langue, on en EXIGE
 * une : chaque partie d'un identifiant doit être un mot anglais — du
 * dictionnaire déposé dans `data/english-words.txt` — ou figurer dans
 * `data/lexicon-jargon.txt`, la liste des termes techniques du projet.
 * Une liste par EXCEPTION n'a pas d'angle mort par oubli : ce qu'elle ne
 * connaît pas, elle le signale.
 *
 * Les accents restent une condamnation sans appel, et sans exception possible.
 *
 * ── Cliquet, pas seuil ────────────────────────────────────────────────────
 *
 * Le renversement met au jour une dette que la première version ne voyait
 * pas. Exiger zéro aujourd'hui rendrait le dépôt incommittable ; l'audit
 * échoue donc quand un compte MONTE, et quand il descend sans être enregistré.
 * `pnpm audit:language --write` après l'un ou l'autre.
 *
 *   pnpm audit:language            compare à la référence
 *   pnpm audit:language --detail   nomme les identifiants un par un
 *   pnpm audit:language --write    fige l'état courant
 */

const ROOT = process.cwd()

/** Les dossiers qu'on lit. Le reste — build, dist, node_modules — ne nous appartient pas. */
const SCOPES = ['apps', 'packages', 'scripts']

const IGNORED = new Set(['node_modules', 'dist', 'build', 'coverage', '.output', '.nuxt', 'android', 'ios', 'src-tauri'])

/**
 * Le dictionnaire anglais, déposé dans le dépôt.
 *
 * Copié depuis `/usr/share/dict/words` (Webster's Second International, 1934,
 * domaine public) plutôt que lu à l'exécution : la CI tourne sur Linux, où ce
 * fichier système n'existe pas toujours, et un garde qui s'abstient là où il
 * compte le plus n'est pas un garde.
 */
const DICTIONARY = new Set(
  fs
    .readFileSync(path.join(ROOT, 'scripts/data/english-words.txt'), 'utf-8')
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
)

/** Le vocabulaire technique du projet — la seule porte de sortie. */
const JARGON = new Set(
  fs
    .readFileSync(path.join(ROOT, 'scripts/data/lexicon-jargon.txt'), 'utf-8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
)

/** `missionIds` → `mission`, `ids`. Les capitales enchaînées restent groupées. */
function words(identifier) {
  return identifier
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-zà-ÿ]+/)
    .filter(Boolean)
}

function stripAccents(word) {
  return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

/**
 * Un mot anglais, ou une de ses formes fléchies.
 *
 * Le dictionnaire ne porte que des lemmes : `rows`, `missions`, `entries`,
 * `dropped`, `rendering` n'y sont pas. Les déplier ici évite d'inscrire chaque
 * pluriel dans la liste d'exceptions, où ils noieraient le jargon qu'elle doit
 * rendre lisible.
 */
function isEnglish(word) {
  /* Les deux listes ensemble : le pluriel d'un terme de jargon est un terme de
     jargon. Sans ça, `databases` était signalé quand `database` passait, et il
     aurait fallu inscrire chaque forme fléchie — la liste d'exceptions serait
     devenue un dictionnaire, et illisible. */
  const known = (candidate) => DICTIONARY.has(candidate) || JARGON.has(candidate)

  if (known(word)) return true
  if (word.endsWith('s') && known(word.slice(0, -1))) return true
  if (word.endsWith('es') && known(word.slice(0, -2))) return true
  if (word.endsWith('ies') && known(`${word.slice(0, -3)}y`)) return true
  if (word.endsWith('ed') && (known(word.slice(0, -2)) || known(word.slice(0, -1)))) return true
  /* Le passé d'un verbe en `-y` retourne son `y`, comme le pluriel un peu plus
     haut : `identified` → `identify`, `verified` → `verify`, `applied` →
     `apply`. La règle en `-ed` seule essayait `identifi` et `identifie`, qui
     n'existent ni l'un ni l'autre — et condamnait un mot anglais ordinaire. */
  if (word.endsWith('ied') && known(`${word.slice(0, -3)}y`)) return true
  if (word.endsWith('ing') && (known(word.slice(0, -3)) || known(`${word.slice(0, -3)}e`))) return true
  return false
}

/**
 * L'identifiant est-il hors règle ?
 *
 * Un accent condamne sans appel. Sinon, il suffit qu'UNE partie ne soit ni
 * anglaise ni déclarée dans le jargon. Les parties de deux lettres ou moins
 * passent : `id`, `db`, `qs`, `to`, `on` ne se jugent pas.
 */
function isForeign(identifier) {
  if (/[éèêëàâäîïôöùûüçÉÈÊÀÂÎÔÙÇ]/.test(identifier)) return true
  return words(identifier)
    .map(stripAccents)
    .some((part) => part.length > 2 && !isEnglish(part))
}

/** Le code d'un `.vue` : le contenu de son bloc `<script>`, et lui seul. */
function sourceOf(file) {
  const raw = fs.readFileSync(file, 'utf-8')
  if (!file.endsWith('.vue')) return raw
  const block = raw.match(/<script[^>]*>([\s\S]*?)<\/script>/)
  return block ? block[1] : ''
}

function declarationsOf(file) {
  const source = ts.createSourceFile(file, sourceOf(file), ts.ScriptTarget.Latest, true)
  const found = new Map()

  const record = (node, kind) => {
    const identifier = node?.name && ts.isIdentifier(node.name) ? node.name.text : null
    if (!identifier || !isForeign(identifier)) return
    const { line } = source.getLineAndCharacterOfPosition(node.name.getStart())
    if (!found.has(identifier)) found.set(identifier, { kind, line: line + 1 })
  }

  const visit = (node) => {
    if (ts.isFunctionDeclaration(node)) record(node, 'fonction')
    else if (ts.isMethodDeclaration(node) || ts.isMethodSignature(node)) record(node, 'méthode')
    else if (ts.isVariableDeclaration(node)) record(node, 'variable')
    else if (ts.isParameter(node)) record(node, 'paramètre')
    else if (ts.isPropertyDeclaration(node) || ts.isPropertySignature(node)) record(node, 'propriété')
    else if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) record(node, 'type')
    else if (ts.isClassDeclaration(node)) record(node, 'classe')
    else if (ts.isEnumDeclaration(node) || ts.isEnumMember(node)) record(node, 'énumération')
    ts.forEachChild(node, visit)
  }

  visit(source)
  return found
}

function files(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED.has(entry.name) || entry.name.startsWith('.')) continue
    const filePath = path.join(dir, entry.name)
    if (entry.isDirectory()) files(filePath, out)
    /*
     * Ni les déclarations, ni les fichiers de passage.
     *
     * Vite dépose un `vite.config.ts.timestamp-….mjs` le temps de charger sa
     * configuration. Il est ignoré par git, il n'existe que sur la machine qui
     * vient de lancer un serveur — et il s'est retrouvé dans la référence du
     * cliquet, écrite depuis une machine où il traînait. La CI, elle, ne l'a
     * pas : le compte descendait d'un, et l'audit refusait un « progrès » que
     * personne n'avait fait.
     */
    else if (
      /\.(ts|tsx|vue|mjs)$/.test(entry.name) &&
      !entry.name.endsWith('.d.ts') &&
      !entry.name.includes('.timestamp-')
    ) {
      out.push(filePath)
    }
  }
  return out
}

/* ── Le relevé ─────────────────────────────────────────────────────────── */

const target = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const detail = process.argv.includes('--detail')

const toRead = target.length
  ? target.flatMap((c) => (fs.statSync(path.join(ROOT, c)).isDirectory() ? files(path.join(ROOT, c)) : [path.join(ROOT, c)]))
  : SCOPES.flatMap((p) => files(path.join(ROOT, p)))

const report = []
let total = 0

for (const file of toRead) {
  const found = declarationsOf(file)
  if (found.size === 0) continue
  total += found.size
  report.push({ file: path.relative(ROOT, file), found })
}

report.sort((a, b) => b.found.size - a.found.size)

console.log(`\n🔤 Audit de langue — ${toRead.length} fichiers lus\n`)

/*
 * Zéro ne court-circuite PAS le cliquet. La première version sortait ici :
 * le jour où la dette tombait à zéro, la référence n'était ni réécrite ni
 * comparée — et la référence périmée laissait revenir, sans un mot, autant
 * d'identifiants qu'elle en comptait encore (mesuré le 2026-10-18 : trois
 * dans `vault.mjs`).
 */
if (total === 0) console.log('✅ Aucun identifiant hors règle.\n')

/* Regroupé par zone : on ne traite pas un cœur de domaine et une vue de la
   même façon, et le rapport doit permettre de choisir. */
const zone = (f) =>
  f.includes('/app/core/') || f.includes('/packages/') ? 'cœur & paquets partagés'
  : f.includes('/app/') || f.includes('/start/') || f.includes('/config/') || f.includes('/database/') ? 'backend HTTP & infrastructure'
  : f.includes('/src/') ? 'clients (vues, magasins)'
  : 'scripts'

const zones = new Map()
for (const r of report) {
  const z = zone(r.file)
  zones.set(z, (zones.get(z) ?? []).concat([r]))
}

for (const [z, entrees] of zones) {
  const n = entrees.reduce((s, e) => s + e.found.size, 0)
  console.log(`── ${z} — ${n} identifiants dans ${entrees.length} fichiers`)
  for (const e of entrees) {
    console.log(`   ${String(e.found.size).padStart(3)}  ${e.file}`)
    if (detail) {
      for (const [identifier, info] of e.found) {
        console.log(`        ${String(info.line).padStart(4)}  ${info.kind.padEnd(11)} ${identifier}`)
      }
    }
  }
  console.log()
}

console.log(`Total : ${total} identifiants hors règle dans ${report.length} fichiers.`)
console.log(`Relancer avec --detail pour les voir un à un.\n`)

/* ── Le cliquet ────────────────────────────────────────────────────────────
 *
 * Le compte a été à zéro le 2026-09-03 — mais avec l'ancien détecteur, qui
 * cherchait le français dans une liste de 253 mots et n'en reconnaissait
 * qu'un sur seize. Le détecteur renversé du 2026-09-07 met au jour 608
 * identifiants que personne n'avait vus. Exiger zéro le jour même rendrait le
 * dépôt incommittable, et une porte qui refuse tout se contourne au lieu de se
 * respecter.
 *
 * Elle ne refuse donc que ce qui EMPIRE, fichier par fichier — et refuse aussi
 * qu'un progrès reste non enregistré, pour la même raison que `audit:ux` : ce
 * qu'on ne fige pas se défait le lendemain.
 *
 * Un terme technique signalé à tort s'ajoute à `data/lexicon-jargon.txt` —
 * jamais en désarmant ce contrôle, et jamais pour y glisser un mot français.
 */
const BASELINE = 'scripts/language-baseline.json'
const current = Object.fromEntries(report.map((r) => [r.file, r.found.size]))

if (process.argv.includes('--write')) {
  fs.writeFileSync(path.join(ROOT, BASELINE), `${JSON.stringify(current, null, 2)}\n`)
  console.log(`✅ Référence écrite : ${BASELINE} (${report.length} fichiers)`)
  process.exit(0)
}

let baseline
try {
  baseline = JSON.parse(fs.readFileSync(path.join(ROOT, BASELINE), 'utf-8'))
} catch {
  console.error(`❌ Référence absente. Créez-la : pnpm audit:language --write`)
  process.exit(1)
}

const gaps = []
for (const file of new Set([...Object.keys(baseline), ...Object.keys(current)])) {
  const was = baseline[file] ?? 0
  const now = current[file] ?? 0
  if (now !== was) gaps.push({ file, was, now })
}

if (gaps.length === 0) {
  console.log('✅ Aucun identifiant hors règle de plus qu’hier.')
  process.exit(0)
}

const worse = gaps.filter((g) => g.now > g.was)
console.error(worse.length ? '✗ Le cliquet doit se resserrer :' : '✗ Progrès non enregistré :')
for (const g of gaps) console.error(`    ${g.file} : ${g.was} → ${g.now}`)
console.error(
  worse.length
    ? '\n  Un identifiant s’écrit en anglais. Renommer avec `node scripts/rename-identifiers.mjs`,\n' +
        '  jamais par chercher-remplacer — les commentaires de ce dépôt sont français.\n' +
        '  Un terme technique légitime s’ajoute à scripts/data/lexicon-jargon.txt.'
    : '\n  Bonne nouvelle mal enregistrée : figez le progrès avec pnpm audit:language --write.'
)
process.exit(1)
