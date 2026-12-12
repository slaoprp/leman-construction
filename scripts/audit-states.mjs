#!/usr/bin/env node
import { relative } from 'node:path'
import ts from 'typescript'
import { walkFiles, sfcScript } from './audit/files.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'
import { layer } from './audit/project.mjs'

/**
 * Une machine à états réinventée à côté de celle du domaine.
 *
 * ── La norme ─────────────────────────────────────────────────────────────
 *
 * `API_STATUS` / `ApiStatus` (`frontend-core/domain/shared/api-status.ts`)
 * nomme les quatre états d'une lecture : IDLE, PENDING, SUCCESS, ERROR. Un
 * écran qui charge quelque chose les emploie, et n'en fabrique pas d'autres.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * L'écriture spontanée est deux valeurs réactives : `loading` et `error`. Elle
 * ne sait pas dire SUCCESS-mais-vide autrement que par l'absence des deux, et
 * c'est là que le mensonge entre. Trois cas trouvés le même jour, dans trois
 * fichiers écrits par trois mains :
 *
 *   ReportsView          `try { … } finally { loading = false }`, sans `catch` :
 *                        un refus affichait « Aucun rapport pour l'instant ».
 *   mobile/MissionsView  `v-else-if="!loading"` → « Aucune mission planifiée
 *                        ce jour » sur une lecture échouée.
 *   ClientsView          `:empty="!loading && !error && contacts.length === 0"`
 *                        — la garde à trois termes, écrite à la main, qu'il
 *                        suffit d'oublier une fois.
 *
 * C'est la même faute qu'`audit:silence` attrape dans les `catch`, un étage
 * plus haut : l'échec prend la forme de l'absence. Deux booléens laissent en
 * plus exister des états qui n'ont aucun sens — occupé ET en échec — qu'un
 * statut unique rend impossibles par construction.
 *
 * ── Ce qui est compté ────────────────────────────────────────────────────
 *
 * Un fichier qui déclare À LA FOIS un `ref` d'occupation (`loading`,
 * `sending`, `saving`, `busy`, `submitting`) et un `ref` d'échec (un nom
 * finissant par `error`, `refusal`). Les deux ensemble : c'est la machine à
 * états écrite à la main. Un seul des deux ne prouve rien — un formulaire peut
 * légitimement n'avoir qu'un message de refus.
 *
 * `pending` n'en fait PAS partie, et c'est une mesure qui l'a dit : dans ce
 * dépôt `pending` désigne des données — les lignes à rapprocher du livre de
 * caisse, le décompte par catalogue — jamais une requête en cours. L'y mettre
 * donnait deux faux positifs sur dix-neuf, et un audit qui crie faux cesse
 * d'être lu.
 *
 * ── Cliquet, pas seuil ───────────────────────────────────────────────────
 *
 * Les fichiers restants sont consignés dans `scripts/states-baseline.json` :
 * on interdit la CROISSANCE, on solde ligne à ligne. Les composables des deux
 * façades (`useResource`, `useAsyncData`) et les sept écrans qui rendent
 * `ScreenState` sont déjà passés au statut ; le reste est surtout des
 * formulaires, où le quatrième état a moins d'enjeu.
 */

/* Les racines viennent du profil (`.claude/project.json`) : ce garde-fou ne
   connaît que des RÔLES, et change de dépôt sans être rouvert. */
const SCANNED = layer('display')
const BASELINE = 'scripts/states-baseline.json'

/** Un drapeau d'occupation — la moitié « en cours » de la machine à la main. */
const BUSY = /^(loading|isLoading|sending|saving|busy|submitting|working)$/i
/** Un porteur d'échec — l'autre moitié. */
const FAILURE = /([Ee]rror|[Rr]efusal)$/

const pairs = {}
const counts = {}
for (const file of walkFiles(SCANNED)) {
  const script = sfcScript(file)
  if (!script) continue
  const ast = ts.createSourceFile(file, script.code, ts.ScriptTarget.Latest, true)
  const busy = []
  const failure = []
  const visit = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      ts.isCallExpression(node.initializer) &&
      /^(ref|shallowRef)$/.test(node.initializer.expression.getText())
    ) {
      if (BUSY.test(node.name.text)) busy.push(node.name.text)
      else if (FAILURE.test(node.name.text)) failure.push(node.name.text)
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(ast, visit)
  if (busy.length && failure.length) {
    const key = relative(process.cwd(), file)
    pairs[key] = `${busy.join(', ')}  +  ${failure.join(', ')}`
    counts[key] = { handRolled: 1 }
  }
}

reportAndRatchet({
  title: '🚦 États — qui réinvente la machine que le domaine nomme',
  script: 'audit:states',
  baseline: BASELINE,
  counts,
  detail: (file) => [pairs[file]],
  summary: `Total : ${Object.keys(counts).length} fichier(s) à deux booléens`,
  onGrowth:
    'Les quatre états ont un nom : `API_STATUS` de @saas-blueprint/shared.\n' +
    '  Un statut à la place des deux booléens.',
})
