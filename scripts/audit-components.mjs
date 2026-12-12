#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { parse } from '@vue/compiler-sfc'
import { walkFiles } from './audit/files.mjs'
import { codeLines } from './audit/comments.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'
import { layer } from './audit/project.mjs'

/**
 * Un composant qu'on ne peut plus lire d'un coup d'œil.
 *
 * ── Ce que la mesure a dit ───────────────────────────────────────────────
 *
 * 111 composants, **médiane 153 lignes** : la grande majorité se lit
 * d'affilée. Puis une queue : 22 au-dessus de 400 lignes, 7 au-dessus de 800,
 * et `MissionsView.vue` à 1286 dont **1128 de script**. Ce n'est pas une
 * moyenne médiocre, c'est une poignée d'écrans qui tiennent une application à
 * eux seuls.
 *
 * ── Les deux mesures, et pourquoi pas une seule ──────────────────────────
 *
 * **Le script** dit combien de raisons de changer un fichier porte. 1128
 * lignes de `<script setup>`, c'est du domaine, des cas d'usage, de la mise en
 * forme et de l'état d'écran dans le même fichier — l'inverse de l'hexagone
 * que `audit:architecture` tient partout ailleurs.
 *
 * **Les balises brutes du gabarit** disent autre chose : le mélange des
 * niveaux d'abstraction (*Clean Components*, §1.6). `TreasuryView` aligne
 * **178 balises HTML pour 1 composant**, `OnboardingView` 120 pour 1. Un
 * gabarit qui descend au `<div>` à côté d'un `<FilterControl>` demande à son
 * lecteur de tenir deux altitudes à la fois. Un fichier long fait de dix
 * composants nommés se lit ; un fichier moyen fait de cent `<div>` ne se lit
 * pas. Une seule des deux mesures manquerait l'un ou l'autre.
 *
 * ── Un seuil ET un cliquet, pas l'un ou l'autre ──────────────────────────
 *
 * Un cliquet sur la taille EXACTE de chaque fichier rougirait à chaque ligne
 * ajoutée, y compris légitime — et une vérification qui rougit pour rien se
 * contourne, ce qui est pire que pas de vérification. Un seuil seul, lui,
 * n'aurait rien empêché : les 22 fichiers sont déjà au-dessus.
 *
 * Donc : le seuil désigne l'ENSEMBLE des fichiers trop gros, et le cliquet
 * porte sur cet ensemble. Les 22 d'aujourd'hui sont consignés comme dette ; on
 * peut les modifier librement, mais aucun fichier NOUVEAU ne les rejoint, et
 * un fichier qui en sort doit être enregistré. C'est le patron d'`audit:ux` et
 * d'`audit:states`, pour la même raison.
 */

/* Les racines viennent du profil (`.claude/project.json`) : ce garde-fou ne
   connaît que des RÔLES, et change de dépôt sans être rouvert. */
const SCANNED = layer('display')
const BASELINE = 'scripts/components-baseline.json'

/**
 * Les seuils, choisis sur la distribution réelle et non sur une opinion.
 *
 * La médiane est à 153 lignes, le troisième quartile bien en dessous de 300.
 * `SCRIPT_MAX` à 300 laisse donc passer l'écrasante majorité et ne désigne que
 * la queue. `RAW_TAGS_MAX` à 90 : `InspectionView` en aligne 190,
 * `TreasuryView` 178, un composant sain en compte quelques dizaines.
 */
const SCRIPT_MAX = 300
const RAW_TAGS_MAX = 90

/**
 * Les balises du gabarit, séparées en brutes et composants.
 *
 * Une majuscule initiale ou un tiret désigne un composant — c'est la règle de
 * résolution de Vue elle-même, pas une heuristique de plus.
 */
function tagsOf(template) {
  const tags = [...template.matchAll(/<([A-Za-z][A-Za-z0-9-]*)/g)].map((match) => match[1])
  const components = tags.filter((tag) => /^[A-Z]/.test(tag) || tag.includes('-')).length
  return { raw: tags.length - components, components }
}

const reasons = {}
const counts = {}
for (const file of walkFiles(SCANNED, { extensions: ['.vue'] })) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  const script = (descriptor.scriptSetup ?? descriptor.script)?.content ?? ''
  /* Les lignes de CODE, prose défalquée. Compter les commentaires ici ferait
     passer un fichier sous le seuil dès qu'on l'allège de sa prose, alors que
     sa structure n'a pas bougé — ce que `CashbookView` a fait le 2026-09-09.
     Ce seuil-ci mesure des raisons de changer, pas un coût de lecture :
     `audit:comments` tient l'autre moitié. */
  const scriptLines = script ? codeLines(script) : 0
  const { raw, components } = tagsOf(descriptor.template?.content ?? '')

  const why = []
  if (scriptLines > SCRIPT_MAX) why.push(`script ${scriptLines} > ${SCRIPT_MAX}`)
  if (raw > RAW_TAGS_MAX) {
    why.push(`${raw} balises brutes > ${RAW_TAGS_MAX} (pour ${components} composant(s))`)
  }
  if (why.length) {
    const key = relative(process.cwd(), file)
    reasons[key] = why
    counts[key] = { oversized: 1 }
  }
}

reportAndRatchet({
  title: '🧱 Composants — ce qui ne se lit plus d’un coup d’œil',
  script: 'audit:components',
  baseline: BASELINE,
  counts,
  detail: (file) => reasons[file],
  summary: `Total : ${Object.keys(counts).length} composant(s) au-dessus des seuils`,
  onGrowth:
    'Un composant de plus tient trop de choses. Découpez par TÂCHE — une tâche\n' +
    "  du gabarit, un composant — et sortez les règles vers le domaine, l'état\n" +
    "  d'écran vers un composable. Voir .claude/skills/clean-component.",
})
