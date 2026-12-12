#!/usr/bin/env node
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { projectProfile } from './audit/project.mjs'

/**
 * La doctrine adressée à l'agent se colle dans un autre dépôt sans être rouverte.
 *
 * ── Ce que la mesure a dit ───────────────────────────────────────────────
 *
 * 117 mentions de ce projet dans les fichiers d'instructions. Mais réparties
 * de façon très inégale, et c'est la répartition qui décide de la règle :
 *
 *   - `.claude/reading/` : **63**. C'est NORMAL, et exempté ci-dessous.
 *   - `CLAUDE.md` : **17**. Normal aussi : c'est la doctrine de CE projet.
 *   - les skills et les commandes : **7**, sur cinq fichiers.
 *
 * Autrement dit la doctrine était déjà portable à 95 %, et personne ne le
 * savait — ni ne pouvait le garantir demain. Sept mentions, c'est peu à
 * corriger et impossible à tenir sans contrôle : elles reviennent une par une,
 * chacune innocente, jusqu'à ce que coller le dossier ailleurs demande une
 * après-midi.
 *
 * ── Ce qu'il interdit, et d'où il le tire ────────────────────────────────
 *
 * Rien n'est écrit en dur ici. Les termes interdits sont DÉRIVÉS de
 * `.claude/project.json` : le nom du projet, les racines de ses couches et
 * leurs préfixes, ses points d'entrée. Le contrôle fonctionne donc tel quel
 * dans un dépôt qui n'a jamais entendu parler de celui-ci — c'est la même
 * inversion que l'audit tient : la doctrine ne connaît que des RÔLES, le profil
 * seul connaît les chemins.
 *
 * Une racine sans séparateur (`scripts`) est ignorée : le mot est trop courant
 * pour être distingué de son sens ordinaire, et un audit qui crie faux cesse
 * d'être lu.
 *
 * ── Les deux exemptions, qui sont le cœur de la règle ────────────────────
 *
 * `.claude/reading/` et `CLAUDE.md` ne sont PAS portables, et ne doivent pas
 * l'être. Un digest de lecture est par définition « mesuré contre CE dépôt » :
 * ses comptes n'ont de sens qu'ici, et un projet qui hérite du dossier
 * commence avec un `reading/` vide. `CLAUDE.md` est la doctrine du projet
 * lui-même. Les rendre génériques les viderait de ce qui les rend crédibles.
 *
 * La ligne passe donc entre la MÉTHODE — portable, dans `skills/`, `agents/`,
 * `commands/` — et le DOSSIER — local, dans `reading/` et `CLAUDE.md`.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Une dépendance implicite : une skill qui suppose pnpm, un monorepo, ou Vue
 * sans jamais nommer un chemin passe. La portabilité qu'il mesure est
 * TEXTUELLE, et c'est la seule qui soit vérifiable. Le reste se voit en
 * collant vraiment le dossier ailleurs — ce que `blueprint:export` fait.
 */

const PORTABLE = ['.claude/skills', '.claude/agents', '.claude/commands']
const PORTABLE_FILES = ['.claude/rejected.md']

/** Les termes que le profil rend interdits dans un fichier portable. */
function forbiddenTerms() {
  const profile = projectProfile()
  const terms = new Map()

  if (profile.name) terms.set(profile.name.toLowerCase(), 'le nom du projet')

  const paths = [...Object.values(profile.layers ?? {}).flat(), ...(profile.entryPoints ?? [])]
  for (const path of paths) {
    /* Chaque préfixe compte : citer `apps/admin` n'est pas plus portable que
       citer `apps/admin/src`. */
    const segments = path.split('/')
    for (let end = segments.length; end >= 2; end--) {
      terms.set(segments.slice(0, end).join('/').toLowerCase(), 'un chemin du projet')
    }
    /* Et le nom de paquet cité NU — `frontend-core` sans son `packages/`.
       Seulement les segments à trait d'union : c'est ce qui distingue un nom de
       paquet d'un mot anglais ordinaire. Interdire `admin` ou `shared`
       ferait crier sur « the admin screen » et « a shared stylesheet », et un
       audit qui crie faux cesse d'être lu. */
    for (const segment of segments) {
      if (segment.includes('-')) terms.set(segment.toLowerCase(), 'un nom de paquet du projet')
    }
  }
  return terms
}

function markdownFiles(root) {
  if (!existsSync(root)) return []
  const found = []
  const visit = (directory) => {
    for (const name of readdirSync(directory)) {
      const path = join(directory, name)
      if (statSync(path).isDirectory()) visit(path)
      else if (path.endsWith('.md')) found.push(path)
    }
  }
  visit(root)
  return found
}

const terms = forbiddenTerms()
const files = [...PORTABLE.flatMap(markdownFiles), ...PORTABLE_FILES.filter((f) => existsSync(f))]

/* Un audit vert sur zéro fichier est le faux vert le plus courant qui soit. */
if (files.length === 0) {
  console.error(`✗ Aucun fichier lu dans ${PORTABLE.join(', ')} — les chemins sont-ils les bons ?`)
  process.exit(1)
}

const failures = []
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, index) => {
    const lowered = line.toLowerCase()
    for (const [term, kind] of terms) {
      if (lowered.includes(term)) {
        failures.push(`${file}:${index + 1} — ${kind} « ${term} »`)
        return
      }
    }
  })
}

console.log(
  `🧳 Portabilité — ${files.length} fichier(s) de doctrine, ` +
    `${terms.size} terme(s) interdits tirés de .claude/project.json`
)

if (failures.length === 0) {
  console.log("\n✅ La doctrine ne nomme aucun chemin de ce projet : elle se colle ailleurs telle quelle.")
  process.exit(0)
}

for (const failure of failures) console.error(`  ✗ ${failure}`)
console.error(
  `\n${failures.length} mention(s). Une skill parle de RÔLES — « la couche d'affichage »,\n` +
    "  « le domaine » — et renvoie à .claude/project.json pour les chemins. Ce qui est\n" +
    "  propre à ce dépôt se range dans .claude/reading/ ou dans CLAUDE.md, qui sont\n" +
    '  exemptés parce que ce sont eux, le dossier local.'
)
process.exit(1)
