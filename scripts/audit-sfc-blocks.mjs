#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { parse } from '@vue/compiler-sfc'
import { walkFiles } from './audit/files.mjs'
import { layer } from './audit/project.mjs'

/**
 * Un composant Vue ne contient QUE des blocs.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * `DataGrid.vue` commençait par la chaîne `IMPORTVUE`, collée avant
 * `<script setup>`. Depuis le **2026-08-20** : trois semaines en production, sur
 * un composant que dix écrans montent. Et `ReportVersionsView.vue` portait
 * quatre lignes de code ORPHELINES avant son bloc — un `import`, un
 * commentaire et un `const demoActif = useDemoData()` — qui n'ont jamais
 * tourné.
 *
 * ── Pourquoi rien ne l'a vu ──────────────────────────────────────────────
 *
 * Parce que Vue s'en moque. Le texte de premier niveau, hors de tout bloc, est
 * IGNORÉ par le compilateur SFC : il ne casse rien, ne s'affiche pas, ne lève
 * pas. Le composant compile, se monte, et se rend normalement.
 *
 * Donc `vue-tsc` passe — il ne lit que le bloc `<script>`. `test:admin` passe —
 * l'écran se monte. Et `check-sfc.sh`, écrit précisément pour attraper les SFC
 * cassés que `vue-tsc` saute en silence, passe LUI AUSSI : il demande à Vite si
 * le composant compile, et il compile. Trois filets, trois mailles trop larges,
 * parce que tous les trois posent la même question — « est-ce que ça marche ? »
 * — et que la réponse est oui.
 *
 * La bonne question est autre : « le fichier contient-il autre chose que ce
 * qu'on y a écrit exprès ? »
 *
 * ── Ce qu'il vérifie ─────────────────────────────────────────────────────
 *
 * Le complément : tout ce qui reste du fichier une fois retirés les blocs
 * déclarés — `<template>`, `<script>`, `<style>`, blocs personnalisés — et les
 * commentaires HTML. Ce reste doit être vide. Un seul caractère qui traîne est
 * du texte que personne n'a voulu, ou du code qui croit s'exécuter.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Du code mort DANS un bloc : une fonction que personne n'appelle est
 * syntaxiquement à sa place, et c'est le travail d'`audit:orphans` et du
 * compilateur. Il ne juge que l'appartenance à un bloc, jamais l'utilité.
 *
 * Il ne lit pas non plus les commentaires HTML de premier niveau, qui sont
 * légitimes — une licence, une note de portage au-dessus du `<template>`.
 */

const scanned = layer('display')
const failures = []
let files = 0

/** Les intervalles occupés par les blocs, bornes ouvrantes et fermantes comprises. */
function blockSpans(source, descriptor) {
  const blocks = [
    descriptor.template,
    descriptor.script,
    descriptor.scriptSetup,
    ...descriptor.styles,
    ...descriptor.customBlocks,
  ].filter(Boolean)

  return blocks
    .map((block) => {
      /* `loc` borne le CONTENU ; on élargit jusqu'aux chevrons des balises. */
      const open = source.lastIndexOf('<', block.loc.start.offset)
      const close = source.indexOf('>', block.loc.end.offset)
      return [open, close === -1 ? source.length : close + 1]
    })
    .sort((left, right) => left[0] - right[0])
}

/** Ce qui reste du fichier une fois les blocs et les commentaires HTML retirés. */
function outsideBlocks(source, spans) {
  let rest = ''
  let cursor = 0
  for (const [start, end] of spans) {
    if (start > cursor) rest += source.slice(cursor, start)
    cursor = Math.max(cursor, end)
  }
  rest += source.slice(cursor)
  return (
    rest
      .replace(/<!--[\s\S]*?-->/g, '')
      /* Un bloc VIDE — `<style scoped></style>` — n'est pas rendu par le
         parseur, faute de contenu à localiser : il resterait donc dans le
         complément et ferait crier l'audit à tort. Il est inutile, pas
         suspect, et c'est `audit:components` qui juge l'inutile. */
      .replace(/<(template|script|style|i18n|docs)\b[^>]*>\s*<\/\1>/g, '')
      .trim()
  )
}

for (const file of walkFiles(scanned, { extensions: ['.vue'] })) {
  files++
  const source = readFileSync(file, 'utf8')
  const { descriptor, errors } = parse(source, { filename: file })
  /* Un fichier que le compilateur refuse déjà relève de `check-sfc.sh` : on ne
     rapporte pas deux fois la même panne sous deux noms différents. */
  if (errors.length > 0) continue

  const stray = outsideBlocks(source, blockSpans(source, descriptor))
  if (stray) {
    const excerpt = stray.replace(/\s+/g, ' ').slice(0, 70)
    failures.push(`${relative(process.cwd(), file)} — « ${excerpt} »`)
  }
}

/* Un audit vert sur zéro fichier est le faux vert le plus courant qui soit. */
if (files === 0) {
  console.error(`✗ Aucun composant lu dans ${scanned.join(', ')} — les chemins sont-ils les bons ?`)
  process.exit(1)
}

console.log(`🧩 Blocs SFC — ${files} composant(s) lus`)

if (failures.length === 0) {
  console.log("\n✅ Aucun texte hors bloc : chaque composant ne contient que ce qu'on y a écrit.")
  process.exit(0)
}

for (const failure of failures) console.error(`  ✗ ${failure}`)
console.error(
  `\n${failures.length} composant(s) portent du texte hors de tout bloc. Vue l'IGNORE —\n` +
    "  d'où trois semaines sans que rien ne le dise. Si c'est du code, il ne s'exécute\n" +
    "  pas : remettez-le dans le bloc ou supprimez-le. Si c'est un reste de fusion ou\n" +
    '  de copier-coller, supprimez-le.'
)
process.exit(1)
