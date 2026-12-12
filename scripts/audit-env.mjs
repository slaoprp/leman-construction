#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

/**
 * Le `.env` du développement : toute variable que l'API lit est nommée dans
 * le modèle qu'on copie.
 *
 * ── La panne (Diagflows, 2026-10-13) ─────────────────────────────────────
 *
 * `pnpm dev` ne démarrait pas sur une copie à jour du dépôt : le modèle que le
 * README faisait copier ne portait aucune des variables `DB_*` que le serveur
 * exige. Le geste documenté donnait un serveur qui refusait de démarrer.
 *
 * Le blueprint avait la même forme, mesurée le 2026-10-18 : `.env.example.dev`
 * — un modèle de février que plus rien ne citait — ne nommait ni `MASTER_DB_*`,
 * ni `R2_*`, ni `STRIPE_*`, et écrivait `PORT=` que le modèle racine interdit.
 * Il a été retiré ; `.env.example` est le seul modèle.
 *
 * ── Ce qu'il vérifie ─────────────────────────────────────────────────────
 *
 * Toute clé lue par l'API — `env.get('CLÉ')` ou `process.env.CLÉ` — est NOMMÉE
 * dans `.env.example`, renseignée ou commentée (`# CLÉ=`). Ici `start/env.ts`
 * n'a pas de schéma : c'est donc le CODE qui fait foi, et le modèle le suit.
 * Aucune des deux listes n'est recopiée dans ce fichier.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Il ne lit aucun `.env` réel (non versionné : un audit qui dépend de la
 * machine ne vaut rien en CI). Une clé construite dynamiquement
 * (`process.env[nom]`) lui échappe. Il ne juge pas les applications front.
 */

const ROOT = process.cwd()
const EXAMPLE = '.env.example'
const SCANNED = ['apps/api/app', 'apps/api/config', 'apps/api/start', 'apps/api/bin', 'apps/api/modules']

/* Posées par le système ou par l'outillage, jamais par le `.env`. */
const PROVIDED = new Set(['NODE_ENV', 'PORT', 'HOST'])

const READ = /(?:env\.get\(\s*['"]|process\.env\.|process\.env\[\s*['"])([A-Z][A-Z0-9_]*)/g

function filesUnder(dir) {
  const out = []
  const walk = (current) => {
    for (const entry of readdirSync(current)) {
      if (entry === 'node_modules') continue
      const path = join(current, entry)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(ts|mjs|js)$/.test(entry) && !/\.test\.ts$/.test(entry)) out.push(path)
    }
  }
  walk(join(ROOT, dir))
  return out
}

const named = new Set(
  [...readFileSync(join(ROOT, EXAMPLE), 'utf8').matchAll(/^#?\s*([A-Z][A-Z0-9_]*)=/gm)].map((m) => m[1])
)

const readers = new Map()
for (const dir of SCANNED) {
  for (const file of filesUnder(dir)) {
    for (const match of readFileSync(file, 'utf8').matchAll(READ)) {
      const key = match[1]
      if (!readers.has(key)) readers.set(key, new Set())
      readers.get(key).add(relative(ROOT, file))
    }
  }
}

/* Un audit vert sur zéro lecture est le faux vert le plus courant qui soit. */
if (readers.size === 0) {
  console.error(`✗ audit:env — aucune lecture de variable trouvée dans ${SCANNED.join(', ')}.`)
  process.exit(1)
}

const missing = [...readers].filter(([key]) => !PROVIDED.has(key) && !named.has(key))

if (missing.length > 0) {
  console.error(`✗ audit:env — ${missing.length} variable(s) lue(s) par l'API et absente(s) de ${EXAMPLE} :`)
  for (const [key, files] of missing) console.error(`    ${key}  ← ${[...files].join(', ')}`)
  console.error(`\n  Nommez-la dans ${EXAMPLE}, renseignée ou commentée : c'est le fichier qu'on copie.`)
  process.exit(1)
}

console.log(`✓ audit:env — ${readers.size} variables lues par l'API, toutes nommées dans ${EXAMPLE}.`)
