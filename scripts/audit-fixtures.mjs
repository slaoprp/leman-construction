#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { layer } from './audit/project.mjs'

/**
 * Un écran ne redéclare pas les DONNÉES du domaine.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * `audit:structure` existe parce qu'un écran avait redéclaré le TYPE `Mission`
 * du domaine. Celui-ci est la même phrase, un étage plus bas : douze vues de
 * l'admin portaient vingt-neuf constantes `DEMO_*` — onze rapports, des régies
 * genevoises, des soldes, des dates de mai 2026 — et **aucune des douze
 * n'appelait `useCases()` ni `useContainer()`**. Ce n'étaient pas des bouchons :
 * ces écrans n'avaient aucun port derrière eux. Des rendus de maquette avec la
 * donnée collée dedans, habillés de la coquille de l'application.
 *
 * Le prix se paie deux fois. À l'usage : la barre latérale affichait
 * « Cabinet Mahler » à un cabinet dont le nom n'était pas encore lu, et le menu
 * annonçait « 42 missions » à un carnet vide. À l'entretien : un écran qui
 * porte sa donnée ne peut pas être branché sur autre chose — c'est tout le
 * bénéfice de l'hexagone qui reste au vestiaire.
 *
 * ── Les deux règles, et pourquoi seulement celles-là ─────────────────────
 *
 * Trois autres familles ont été comptées avant d'écrire ce fichier, et deux ont
 * été écartées PARCE QUE la mesure les a condamnées :
 *
 *   - interdire les replis `x || "Nom"` : 43 occurrences, 2 vrais. Un audit à
 *     5 % de signal crie faux et cesse d'être lu ;
 *   - interdire le vocabulaire de la maquette : l'extraction rend 585
 *     candidats où se mélangent `1204 Genève` (une donnée), `+ Ajouter une
 *     ligne` (un libellé) et `AM-CALO` (un code du domaine). Inexploitable.
 *
 * Restent les deux qui se jugent sur la STRUCTURE et non sur le contenu :
 *
 *   1. `data` — une vue déclare des données de démonstration sans jamais
 *      demander le conteneur. Douze fichiers au départ ;
 *   2. `counter` — un nombre écrit en dur dans une pastille de compteur
 *      (`<span class="num">42</span>`). Onze occurrences mesurées, onze vraies :
 *      une pastille de compteur n'est jamais une constante.
 *
 * ── Cliquet, pas seuil ───────────────────────────────────────────────────
 *
 * Le dépôt en porte trop pour exiger zéro aujourd'hui. L'audit échoue donc
 * quand un compte MONTE — et aussi quand il descend sans être enregistré, pour
 * la même raison que `audit:ux` : un progrès qu'on ne fige pas est un progrès
 * qu'on peut défaire demain.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Une donnée de démonstration écrite directement dans le `<template>` sans
 * passer par une constante — `<b>Régie Sécheron</b>`. Elle demande de juger le
 * contenu d'une chaîne, et c'est exactement ce que la mesure a déconseillé.
 * L'écran qui passe au conteneur les emporte de toute façon.
 *
 *   pnpm audit:fixtures            compare à la référence
 *   pnpm audit:fixtures --detail   les nomme un par un
 *   pnpm audit:fixtures --write    fige l'état courant
 */

const ROOT = new URL('..', import.meta.url).pathname
const BASELINE = 'scripts/fixtures-baseline.json'
/* Les racines viennent du profil (`.claude/project.json`) : ce garde-fou ne
   connaît que des RÔLES, et change de dépôt sans être rouvert. */
const SCANNED = layer('display')

/** Les noms qui annoncent une donnée de démonstration, et rien d'autre. */
const DATA_BINDING = /\bconst\s+(DEMO|FIXTURE|SEED)_[A-Z0-9_]*\s*(:|=)/g

/**
 * Une pastille de compteur dont le contenu est écrit à la main.
 *
 * Ancré sur la CLASSE et non sur le nombre : `<span class="num">42</span>` est
 * un compteur, `<rect width="9">` ne l'est pas. Sans cet ancrage l'audit
 * ramasserait chaque `viewBox` et chaque coordonnée de tracé — environ quatre-
 * vingts faux positifs sur les deux seuls fichiers de la coquille.
 */
const COUNTER_BADGE = /<(span|b|em|div)\s+class="(?:num|badge|ct|n)"[^>]*>\s*\d[^<]*<\/\1>/g

/**
 * Un NOM PROPRE écrit dans une constante d'écran.
 *
 * ── Ce que les deux premières règles ne voyaient pas ─────────────────────
 *
 * Le 2026-09-08, l'écran des paramètres montrait quatre personnes qui
 * n'existaient pas — Camille Morel, Marc Dubois, Noémie Faivre, Julien Rossier
 * — à un cabinet réel, jeu de démonstration ÉTEINT. Elles vivaient dans un
 * `const team` recopié de la maquette, à côté de deux imprimantes et de trois
 * connecteurs labo.
 *
 * Aucune des deux règles ci-dessus ne pouvait le dire. La première cherche
 * `DEMO_*` : c'est une CONVENTION DE NOM, et ces constantes s'appelaient
 * `team`, `printers`, `labs`. La seconde compte des pastilles. L'audit était
 * vert sur cet écran depuis le premier jour.
 *
 * ── Pourquoi le nom propre, et pas la forme ──────────────────────────────
 *
 * « Une constante de module qui est un tableau d'objets » a été mesurée
 * d'abord : 20 candidats, dont `TABS`, `COLUMNS`, `PALETTE`, `SECTIONS`,
 * `SEPARATORS` — du vocabulaire d'interface, parfaitement à sa place dans son
 * écran. Six vrais sur vingt, le même profil que les deux règles écartées à
 * l'écriture de ce fichier.
 *
 * Deux mots capitalisés entre guillemets, c'est autre chose : personne
 * n'appelle une colonne « Camille Morel ». Mesuré sur les trois répertoires :
 * DEUX sites, le `team` des paramètres et le `CLIENTS` de `MissionsView` — dix
 * régies genevoises avec leurs adresses de courriel, qui fabriquent
 * quarante-deux missions dans l'écran. Deux candidats, deux vrais.
 *
 * ── Et pourquoi le conteneur n'excuse PAS celui-ci ───────────────────────
 *
 * La première règle se tait dès qu'une vue appelle `useCases()` : un jeu nommé
 * y est un repli assumé. Ici non — `MissionsView` appelle le conteneur ET
 * fabrique ses régies. Un nom propre en dur atteint l'utilisateur quoi qu'il
 * arrive, et c'est précisément l'accident : « Cabinet Mahler » dans la barre
 * latérale d'un cabinet qui s'appelle autrement.
 */
const PROPER_NAME = /["'`][A-ZÉÈÀÂÎÔÛ][a-zà-ÿ]{2,}\s+[A-ZÉÈÀÂÎÔÛ][a-zà-ÿ]{2,}["'`]/
const MODULE_CONSTANT = /^const\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*[[{]/gm

/** Le bloc `<script>`, commentaires retirés — ils citent des noms propres. */
function scriptOf(source) {
  const start = source.indexOf('<script')
  const end = source.indexOf('</script>')
  if (start === -1 || end === -1) return ''
  return source
    .slice(start, end)
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ')
}

/**
 * Les constantes d'un écran qui portent un nom propre.
 *
 * La fenêtre s'arrête au premier `\n]` ou `\n}` : une constante suivante ne doit
 * pas être imputée à celle qu'on lit.
 */
function properNamed(script) {
  const found = []
  MODULE_CONSTANT.lastIndex = 0
  let match
  while ((match = MODULE_CONSTANT.exec(script))) {
    const name = match[1]
    if (/^(DEMO|FIXTURE|SEED)_/.test(name)) continue
    const rest = script.slice(match.index)
    const close = rest.search(/\n[\]}]/)
    const body = rest.slice(0, close === -1 ? 2000 : close)
    const hit = body.match(PROPER_NAME)
    if (hit) found.push(`const ${name} … ${hit[0]}`)
  }
  return found
}

/** Une vue qui demande le conteneur ne redéclare pas ce qu'il lui donnerait. */
const ASKS_CONTAINER = /\buseCases\s*\(|\buseContainer\s*\(/

function sfcFilesIn(dir) {
  const found = []
  let entries
  try {
    entries = readdirSync(join(ROOT, dir))
  } catch {
    return found
  }
  for (const name of entries) {
    const path = join(dir, name)
    if (statSync(join(ROOT, path)).isDirectory()) found.push(...sfcFilesIn(path))
    else if (name.endsWith('.vue')) found.push(path)
  }
  return found
}

/** Le gabarit seul — le bloc `<script>` porte des `viewBox` et des tracés. */
function templateOf(source) {
  const start = source.indexOf('<template>')
  return start === -1 ? '' : source.slice(start)
}

function inspect(path) {
  const source = readFileSync(join(ROOT, path), 'utf8')
  const bindings = [...source.matchAll(DATA_BINDING)]
  const counters = [...templateOf(source).matchAll(COUNTER_BADGE)]
  const named = properNamed(scriptOf(source))
  return {
    /* Une vue branchée sur le conteneur a le droit de garder un jeu nommé :
       c'est un repli assumé, pas une donnée orpheline. Non branchée, chaque
       constante est un écran qui n'a pas de port. */
    data: ASKS_CONTAINER.test(source) ? 0 : bindings.length,
    counter: counters.length,
    /* Sans exemption : voir `PROPER_NAME`. Un nom propre en dur atteint
       l'utilisateur, que l'écran soit branché ou non. */
    person: named.length,
    samples: {
      data: ASKS_CONTAINER.test(source) ? [] : bindings.map((m) => m[0].trim()),
      counter: counters.map((m) => m[0].trim()),
      person: named,
    },
  }
}

const files = SCANNED.flatMap(sfcFilesIn).sort()
const current = {}
const details = {}
for (const path of files) {
  const { data, counter, person, samples } = inspect(path)
  if (data === 0 && counter === 0 && person === 0) continue
  current[relative('', path)] = { data, counter, person }
  details[relative('', path)] = samples
}

const totals = Object.values(current).reduce(
  (sum, f) => ({
    data: sum.data + f.data,
    counter: sum.counter + f.counter,
    person: sum.person + f.person,
  }),
  { data: 0, counter: 0, person: 0 }
)

if (process.argv.includes('--detail')) {
  for (const [path, sample] of Object.entries(details)) {
    console.log(`\n  ${path}`)
    for (const line of [...sample.data, ...sample.counter, ...sample.person]) {
      console.log(`      ${line}`)
    }
  }
  console.log('')
}

if (process.argv.includes('--write')) {
  writeFileSync(join(ROOT, BASELINE), `${JSON.stringify(current, null, 2)}\n`)
  console.log(`✅ Référence écrite : ${BASELINE} (${Object.keys(current).length} fichiers)`)
  process.exit(0)
}

let baseline
try {
  baseline = JSON.parse(readFileSync(join(ROOT, BASELINE), 'utf8'))
} catch {
  console.error(`❌ Référence absente. Créez-la : pnpm audit:fixtures --write`)
  process.exit(1)
}

/* Les deux listes en entier, comme le demande `CLAUDE.md` : un fichier retiré
   de la référence compte autant qu'un fichier qui empire. */
const gaps = []
for (const path of new Set([...Object.keys(baseline), ...Object.keys(current)])) {
  const was = { data: 0, counter: 0, person: 0, ...(baseline[path] ?? {}) }
  const now = { data: 0, counter: 0, person: 0, ...(current[path] ?? {}) }
  for (const kind of ['data', 'counter', 'person']) {
    if (now[kind] > was[kind]) gaps.push({ path, kind, was: was[kind], now: now[kind], worse: true })
    else if (now[kind] < was[kind]) gaps.push({ path, kind, was: was[kind], now: now[kind], worse: false })
  }
}

const LABEL = {
  data: 'données de démonstration sans conteneur',
  counter: 'compteur écrit en dur',
  person: 'nom propre écrit dans une constante',
}

console.log(
  `  ${totals.data} donnée(s) de démonstration hors conteneur · ${totals.counter} compteur(s) en dur ` +
    `· ${totals.person} nom(s) propre(s) en dur · ${Object.keys(current).length} fichier(s)`
)

if (gaps.length === 0) {
  console.log('✅ Aucun écran ne redéclare les données du domaine plus qu’hier.')
  process.exit(0)
}

const worse = gaps.filter((g) => g.worse)
console.error(worse.length ? '\n✗ Le cliquet doit se resserrer :' : '\n✗ Progrès non enregistré :')
for (const gap of gaps) {
  console.error(`    ${gap.path} — ${LABEL[gap.kind]} : ${gap.was} → ${gap.now}`)
}
console.error(
  worse.length
    ? '\n  Un écran prend ses données au conteneur (`useCases()`), pas à une constante.\n' +
        '  Voir la tranche `ReportsView` : domaine, port, cas d’usage, seed, adaptateurs.'
    : '\n  Bonne nouvelle mal enregistrée : figez le progrès avec pnpm audit:fixtures --write.'
)
process.exit(1)
