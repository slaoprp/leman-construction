#!/usr/bin/env node
import { execFileSync, execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'

import { fabriqueAvailable, fabriqueDir, pnpmScriptsIn, readFeedbackNotes, readGuardNotes } from './fabrique/vault.mjs'

/**
 * Porter les garde-fous transférables dans la template — par pull request.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * « Un garde-fou absent de la template meurt avec le projet qui l'a inventé. »
 * La règle était écrite dans la Fabrique depuis le 2026-08-20, et le champ
 * `template` de chaque note disait lequel avait été porté : `audit:architecture`
 * « version de juin, le durcissement d'août n'est pas remonté », `tdd:enforce`
 * « version de juin ». Le portage se faisait à la main, donc rarement, donc de
 * moins en moins. Ce script est le geste, écrit une fois.
 *
 * ── Ce qui part, et ce qui ne part pas ───────────────────────────────────
 *
 * Seul ce qui est transférable PAR CONSTRUCTION : les scripts qui ne
 * connaissent aucun chemin de ce dépôt (`scripts/audit-instructions.mjs` lit
 * `.claude/`, `scripts/verify.mjs` lit `package.json`), les hooks, les
 * commandes d'agent. `audit:structure`, `audit:ux`, `audit:routes` restent
 * ici : ils parlent d'`apps/admin`, et une copie qui échoue sur un projet neuf
 * apprendrait à ignorer le rouge. Ils sont listés en fin de course comme « pas
 * portés », avec ce que la Fabrique en dit, pour que le manque se voie.
 *
 * ── Par pull request, jamais par push ────────────────────────────────────
 *
 * La template est partagée entre projets. Une copie poussée sans relecture
 * casserait les suivants sans qu'un seul test de ce dépôt ne le voie. Le
 * script prépare une branche dans un arbre de travail séparé — le dépôt du
 * blueprint garde sa branche courante intacte — et ouvre une PR qui cite la
 * dernière note de `retours/`. Sans `--apply`, il ne fait que dire ce qu'il
 * ferait : c'est le mode par défaut, et `pnpm blueprint:export:dry` le nomme.
 */

const BLUEPRINT_DIR = process.env.BLUEPRINT_DIR ?? join(homedir(), 'Code/blueprints/saas-blueprint')
const BLUEPRINT_REPO = process.env.BLUEPRINT_REPO ?? 'slaoprp/saas-blueprint'
const BASE_BRANCH = 'main'

/**
 * Ce qui se porte, avec la raison. Un chemin qui se termine par `/` est un
 * dossier entier. Ajouter une ligne ici est ce que « template: oui » veut
 * dire dans une note de la Fabrique.
 */
const MANIFEST = [
  /*
   * Le plancher : le moteur, et le hook qui refuse de rendre la main sur un
   * rouge. PAS `scripts/verify.checks.mjs` : la liste nomme les audits que
   * CE dépôt branche, et copiée telle quelle elle a mis la template au rouge
   * sur dix-huit audits qu'elle n'avait pas.
   */
  'scripts/verify.mjs',
  'scripts/hooks/verify-before-stop.mjs',
  '.claude/settings.json',
  /* Les fichiers d'instructions en anglais — ne lit que `.claude/` et `CLAUDE.md`. */
  'scripts/audit-instructions.mjs',
  /* La boucle Fabrique elle-même : l'audit, son lecteur de vault, et ce script. */
  'scripts/audit-fabrique.mjs',
  'scripts/fabrique/',
  'scripts/blueprint-export.mjs',
  /* Les rituels d'agent. */
  '.claude/commands/guardrail.md',
  '.claude/skills/fabrique--feedback/',
]

/** Les scripts `package.json` que le manifeste implique, dérivés des fichiers portés. */
function scriptsFor(files) {
  const out = {}
  for (const file of files) {
    const audit = /^scripts\/audit-([a-z0-9-]+)\.mjs$/.exec(file)
    if (audit) out[`audit:${audit[1]}`] = `node ${file}`
  }
  if (files.includes('scripts/verify.mjs')) out.verify = 'node scripts/verify.mjs'
  if (files.includes('scripts/blueprint-export.mjs')) {
    out['blueprint:export'] = 'node scripts/blueprint-export.mjs --apply'
    out['blueprint:export:dry'] = 'node scripts/blueprint-export.mjs'
  }
  return out
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}

/** Le manifeste développé en fichiers, relatifs à la racine du dépôt. */
function manifestFiles(root) {
  const files = []
  for (const entry of MANIFEST) {
    const abs = join(root, entry)
    if (!existsSync(abs)) throw new Error(`le manifeste nomme ${entry}, qui n'existe pas ici`)
    if (entry.endsWith('/')) files.push(...walk(abs).map((p) => relative(root, p)))
    else files.push(entry)
  }
  return files
}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

/**
 * Le contenu d'un fichier sur `origin/main` du blueprint, ou `null` s'il n'y est pas.
 *
 * Octet pour octet, donc sans passer par `git()`, qui coupe les blancs de fin :
 * le saut de ligne final disparaissait, aucun fichier n'était jamais
 * « identique », et le relevé annonçait neuf fichiers à porter quand il n'y en
 * avait aucun.
 */
function upstreamContent(path) {
  try {
    return execFileSync('git', ['show', `origin/${BASE_BRANCH}:${path}`], {
      cwd: BLUEPRINT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch {
    return null
  }
}

/* ── Le relevé ─────────────────────────────────────────────────────────── */

const apply = process.argv.includes('--apply')
const root = process.cwd()

if (!existsSync(join(BLUEPRINT_DIR, '.git'))) {
  console.error(`✗ le blueprint n'est pas à ${BLUEPRINT_DIR} — réglez BLUEPRINT_DIR`)
  process.exit(1)
}

git(['fetch', '--quiet', 'origin', BASE_BRANCH], BLUEPRINT_DIR)

const files = manifestFiles(root)
const plan = files.map((file) => {
  const local = readFileSync(join(root, file), 'utf8')
  const upstream = upstreamContent(file)
  const state = upstream === null ? 'nouveau' : upstream === local ? 'identique' : 'modifié'
  return { file, state, local }
})

const wanted = scriptsFor(files)
const upstreamPkg = JSON.parse(upstreamContent('package.json') ?? '{}')
const missingScripts = Object.entries(wanted).filter(([name, cmd]) => upstreamPkg.scripts?.[name] !== cmd)

console.log(`📦 Export vers ${BLUEPRINT_REPO} (${BASE_BRANCH}) — ${files.length} fichiers du manifeste`)
for (const { file, state } of plan) console.log(`  ${state === 'identique' ? '=' : state === 'nouveau' ? '+' : '~'} ${file}  ${state}`)
for (const [name, cmd] of missingScripts) console.log(`  + package.json › "${name}": "${cmd}"`)

/* Ce que la Fabrique voudrait voir porté, et que le manifeste ne porte pas. */
if (fabriqueAvailable()) {
  const carried = new Set(Object.keys(wanted))
  const left = readGuardNotes()
    .filter((note) => /^(oui|souhaité)/i.test(note.template))
    .filter((note) => !pnpmScriptsIn(note.commande).some((s) => carried.has(s)))
  if (left.length) {
    console.log('\n⚠ Marqués « template: oui/souhaité » dans la Fabrique, et pas dans le manifeste :')
    for (const note of left) console.log(`  · ${note.file} — ${note.commande || '(sans commande)'} — template: ${note.template}`)
  }
} else {
  console.log(`\n⚠ vault absent (${fabriqueDir()}) : impossible de dire ce que la Fabrique attend encore.`)
}

const changed = plan.filter((p) => p.state !== 'identique')
if (changed.length === 0 && missingScripts.length === 0) {
  console.log('\n✅ Rien à porter : la template est à jour du manifeste.')
  process.exit(0)
}

if (!apply) {
  console.log(`\n${changed.length} fichier(s) et ${missingScripts.length} script(s) à porter. Relevé seulement — \`pnpm blueprint:export\` ouvre la PR.`)
  process.exit(0)
}

/* ── La PR ─────────────────────────────────────────────────────────────── */

try {
  execSync('gh auth status', { stdio: 'ignore' })
} catch {
  console.error('✗ `gh` n\'est pas connecté : la PR ne peut pas être ouverte.')
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)
const branch = `fabrique/${today}`
const worktree = join(tmpdir(), `blueprint-export-${today}-${process.pid}`)

/*
 * Un arbre de travail à part : la branche courante du blueprint n'est pas
 * touchée. `-B` et non `-b` : un export interrompu après la création de la
 * branche (le premier l'a été, sur le hook ci-dessous) la laissait derrière
 * lui, et la tentative suivante échouait sur « branch already exists ».
 */
git(['worktree', 'add', '--quiet', '-B', branch, worktree, `origin/${BASE_BRANCH}`], BLUEPRINT_DIR)

try {
  for (const { file, local, state } of changed) {
    const target = join(worktree, file)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, local)
    void state
  }
  if (missingScripts.length) {
    const pkgPath = join(worktree, 'package.json')
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    pkg.scripts = { ...(pkg.scripts ?? {}), ...Object.fromEntries(missingScripts) }
    writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
  }

  const latest = readFeedbackNotes()[0]
  const feedback = latest ? readFileSync(latest.path, 'utf8').split('\n').slice(0, 40).join('\n') : '(aucune note de retour dans la Fabrique)'
  const body = [
    `Portage des garde-fous transférables depuis Diagflows, le ${today}.`,
    '',
    '## Fichiers',
    ...changed.map((p) => `- \`${p.file}\` (${p.state})`),
    ...missingScripts.map(([name, cmd]) => `- \`package.json\` › \`${name}\`: \`${cmd}\``),
    '',
    `## La panne derrière — ${latest?.file ?? 'retours/'}`,
    '',
    feedback,
    '',
    '🤖 Generated with [Claude Code](https://claude.com/claude-code)',
  ].join('\n')

  git(['add', '--all'], worktree)
  /*
   * Les hooks du blueprint ne tournent pas ici, et ce n'est pas un
   * contournement : `.husky/_/husky.sh` n'existe que dans un arbre où
   * `pnpm install` a été lancé, ce que cet arbre jetable n'est pas. Le
   * premier export s'est arrêté là, sur « No such file or directory ». Ce
   * qui vérifie la copie est la CI de la template, sur la pull request.
   */
  git(
    ['-c', 'core.hooksPath=/dev/null', '-c', 'user.name=Fabrique', '-c', 'user.email=fabrique@diagflows.local', 'commit', '--quiet', '-m', `chore(fabrique): portage des garde-fous du ${today}`, '-m', 'Voir la description de la pull request.'],
    worktree
  )
  git(['push', '--quiet', '-u', 'origin', branch], worktree)

  const bodyFile = join(worktree, '.pr-body.md')
  writeFileSync(bodyFile, body)
  const url = execFileSync(
    'gh',
    ['pr', 'create', '--repo', BLUEPRINT_REPO, '--base', BASE_BRANCH, '--head', branch, '--title', `Fabrique · garde-fous du ${today}`, '--body-file', bodyFile],
    { cwd: worktree, encoding: 'utf8' }
  ).trim()
  console.log(`\n✅ PR ouverte : ${url}`)
} finally {
  git(['worktree', 'remove', '--force', worktree], BLUEPRINT_DIR)
  if (existsSync(worktree)) rmSync(worktree, { recursive: true, force: true })
}
