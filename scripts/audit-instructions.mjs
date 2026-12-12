#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

/**
 * Les fichiers d'instructions sont écrits en anglais.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * `.claude/commands/guardrail.md` a été livré en français le 2026-09-04, alors
 * que `CLAUDE.md` — le fichier de doctrine dont il est le prolongement direct —
 * est en anglais depuis toujours. Personne ne l'a vu : aucun contrôle ne lisait
 * ces fichiers-là.
 *
 * `pnpm audit:language` ne pouvait rien y faire. Il lit l'AST TypeScript, et
 * ignore délibérément les commentaires et le contenu des chaînes — c'est ce qui
 * le rend juste sur le code, et aveugle au Markdown.
 *
 * ── Ce que la règle recouvre, et ce qu'elle ne recouvre pas ──────────────
 *
 * Les fichiers d'INSTRUCTIONS (`CLAUDE.md`, tout `.claude/`) sont en anglais.
 * Les commentaires de code, les messages de commit, les descriptions de pull
 * request et les chaînes montrées à l'utilisateur restent français, et cette
 * règle-là ne bouge pas — c'est la plus défendue de `CLAUDE.md`.
 *
 * ── Pourquoi les citations sont exclues ──────────────────────────────────
 *
 * `CLAUDE.md` cite « pas encore implémenté » (ce que l'application affiche) et
 * « sans vérification » (ce que la personne tape pour ouvrir le hook). Ces deux
 * chaînes DOIVENT rester françaises : ce sont des données, pas de la prose. Un
 * audit qui les compterait crierait à tort dès le premier jour, et un audit qui
 * crie à tort cesse d'être lu — c'est la leçon des quatre faux positifs
 * d'`audit:ux`.
 *
 * Sont donc retirés avant lecture : les blocs de code, le code en ligne, les
 * chaînes entre guillemets droits et entre guillemets français.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Il cherche des mots-outils français, pas la langue. Une phrase anglaise
 * maladroite lui va très bien, et un fichier écrit en allemand passerait sans
 * un mot. Il attrape la panne vécue — un fichier rédigé en français — et rien
 * de plus.
 */

const SCANNED = ['.claude', 'CLAUDE.md']
const IGNORED = ['worktrees', 'node_modules']

/**
 * Des mots-outils qui n'existent pas en anglais.
 *
 * Choisis pour qu'aucun ne soit un mot anglais courant : ni `on`, ni `car`, ni
 * `pain`, ni `son`, ni `note`. Un seul homographe suffirait à rendre l'audit
 * bruyant sur de la prose anglaise parfaitement correcte.
 */
const FRENCH_MARKERS = [
  'qui', 'que', 'quoi', 'dans', 'pour', 'avec', 'plutôt', 'une', 'des', 'les',
  'est', 'sont', 'cette', 'ces', 'par', 'sur', 'pas', 'leur', 'ainsi', 'donc',
  'être', 'fait', 'faut', 'sans', 'nous', 'vous', 'elle', 'ils', 'chaque',
  'toujours', 'jamais', 'alors', 'parce', 'lorsque', 'depuis', 'déjà', 'ici',
]

const MARKER = new RegExp(`\\b(${FRENCH_MARKERS.join('|')})\\b`, 'gi')

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (IGNORED.includes(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (path.endsWith('.md')) out.push(path)
  }
  return out
}

/** La prose seule : ni code, ni citation. */
function prose(text) {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '')
    .replace(/"[^"\n]*"/g, '')
    .replace(/«[^»]*»/g, '')
}

const files = []
for (const entry of SCANNED) {
  if (!existsSync(entry)) continue
  if (statSync(entry).isDirectory()) walk(entry, files)
  else if (entry.endsWith('.md')) files.push(entry)
}

if (files.length === 0) {
  console.error(
    '✗ Aucun fichier d’instructions lu — un audit vert sur zéro fichier ne prouve rien.'
  )
  process.exit(1)
}

const guilty = []
for (const file of files) {
  const found = prose(readFileSync(file, 'utf8')).match(MARKER)
  if (found) {
    const unique = [...new Set(found.map((w) => w.toLowerCase()))].slice(0, 8)
    guilty.push({ file: relative(process.cwd(), file), count: found.length, unique })
  }
}

if (guilty.length === 0) {
  console.log(`✅ ${files.length} fichier(s) d’instructions, tous en anglais.`)
  process.exit(0)
}

for (const g of guilty) {
  console.error(
    `✗ ${g.file} — ${g.count} mot(s) français : ${g.unique.join(', ')}\n` +
      `  Les fichiers d’instructions sont en anglais, comme CLAUDE.md.\n` +
      `  Une chaîne citée qui doit rester française se met entre guillemets.`
  )
}
process.exit(1)
