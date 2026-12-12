#!/usr/bin/env node
import { relative } from 'node:path'
import { readFileSync } from 'node:fs'
import { walkFiles, sfcScript } from './audit/files.mjs'
import { commentLines } from './audit/comments.mjs'
import { layer } from './audit/project.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'

/**
 * Un écran qui se lit dans son commentaire plutôt que dans son code.
 *
 * ── Ce que la mesure a dit ───────────────────────────────────────────────
 *
 * 150 fichiers de la couche d'affichage, 4970 lignes de commentaire pour
 * 18649 de code — **27 %**. Mais la moyenne ne dit rien ici : la MÉDIANE est à
 * 16 lignes de commentaire par fichier, le troisième quartile à 38. La grande
 * majorité des écrans commentent peu, et bien.
 *
 * Puis une queue, et c'est elle le sujet : 17 fichiers au-dessus de 60 lignes,
 * 10 au-dessus de 100, et `MissionsView.vue` à **403 lignes de commentaire**.
 * Ouvrir cet écran coûte 403 lignes de prose avant la première instruction.
 *
 * ── Ce que ces 403 lignes racontent ──────────────────────────────────────
 *
 * Elles ont été lues, une par une. Ce ne sont pas des commentaires qui
 * paraphrasent le code — le dépôt n'en écrit pas, il y a **12** commentaires
 * `//` dans tout le back-office. Ce sont des RÉCITS D'INCIDENT : « Jusqu'au
 * 2026-09-08, cette liste était celle de la maquette », « Cet écran tenait sa
 * propre liste — JM, SK, CM, PL », « Huit prestations écrites en dur ».
 *
 * De la connaissance vraie, chèrement acquise, et **rangée au mauvais
 * endroit**. Cette histoire a déjà deux domiciles : la Fabrique du second
 * cerveau (`/fabrique--feedback`) et `git log`. Recopiée dans l'écran, elle se
 * paie à chaque lecture, par un humain comme par un agent, et elle grandit
 * seule : personne n'efface jamais le récit d'une panne réparée.
 *
 * ── Pourquoi la couche d'AFFICHAGE, et elle seule ────────────────────────
 *
 * Ce garde-fou ne lit que la couche « display » du profil
 * (`.claude/project.json`) : ni le domaine, ni les adaptateurs, ni
 * l'outillage. Cette exemption est le cœur de la règle, pas une commodité.
 *
 * `CLAUDE.md` dit que les commentaires « expliquent POURQUOI une ligne
 * existe, souvent longuement, et sont la chose la plus précieuse du dépôt ».
 * C'est vrai — là où il y a un pourquoi. Le domaine (`frontend-core`, 32,6 %
 * de commentaire) porte les règles métier suisses que rien dans le code ne
 * peut déduire. Un audit (`scripts/`, 29,2 %) DOIT porter sa raison : c'est
 * l'étape 6 de `/guardrail`, et un garde-fou sans sa raison redevient du
 * folklore. Les toucher serait détruire exactement ce que ce dépôt a de mieux.
 *
 * Un écran, lui, AFFICHE. Il n'a pas de pourquoi propre : ses raisons vivent
 * dans le domaine qu'il consulte. Quand il en accumule 400 lignes, c'est le
 * signe que du domaine, de l'histoire, ou les deux, se sont installés dans un
 * fichier qui n'est pas le leur — le même diagnostic qu'`audit:fixtures` pose
 * sur les données et `audit:structure` sur les types, une marche plus haut.
 *
 * ── Deux mesures, et pourquoi pas une ────────────────────────────────────
 *
 * **Le total** dit ce que coûte l'ouverture du fichier. **Le plus long bloc**
 * dit autre chose : 60 lignes en douze notes de cinq lignes se lisent au fil
 * du code ; 60 lignes d'un seul tenant sont un chapitre qu'on saute — et un
 * chapitre qu'on saute n'a jamais protégé personne. La médiane du plus long
 * bloc est à 11 lignes ; 18 fichiers dépassent 20.
 *
 * Les deux seuils réunis désignent **26 fichiers sur 150** : c'est la dette
 * consignée dans la référence, et elle ne grandit plus.
 *
 * ── Le seuil DÉSIGNE, le cliquet RETIENT — et ils ne mesurent pas la même chose
 *
 * Les deux seuils ne servent qu'à nommer les fichiers à traiter en premier :
 * 26 sur 150. Le cliquet, lui, porte sur le compte EXACT de CHAQUE fichier,
 * seuils ou pas.
 *
 * La première version ne retenait qu'une appartenance (`{ verbose: 1 }`) pour
 * les seuls fichiers au-dessus des seuils, et c'était deux trous. Un fichier
 * déjà listé pouvait passer de 403 à 800 lignes de prose sans que rien ne
 * rougisse — un cliquet qui gèle une LISTE ne gèle pas une QUANTITÉ. Et les
 * 514 blocs de quatre lignes ou moins répartis dans le reste de la couche
 * n'étaient comptés nulle part : ce sont eux qu'on voit en ouvrant un fichier,
 * un par un, et aucun ne franchira jamais un seuil de soixante.
 *
 * Au compte exact, la prose de la couche d'affichage ne peut plus que
 * BAISSER. Le prix est assumé : ajouter une phrase à un écran rougit, et il
 * faut soit la déplacer, soit `--write` en le disant. C'est exactement ce
 * qu'on veut d'un écran — il affiche, il ne se raconte pas.
 *
 * ── Ce qui a été mesuré et écarté ────────────────────────────────────────
 *
 * « Un commentaire par déclaration trahit un nom faible » — la thèse est
 * séduisante et la mesure la refuse : densité MÉDIANE de 20 % des
 * déclarations documentées, q90 à 45 %, et **4 fichiers seulement** au-dessus
 * de 50 %. Les quatre sont déjà désignés par le volume. La densité
 * n'ajouterait donc rien qu'une seconde façon de nommer les mêmes fichiers.
 *
 * Et la lecture à la main de 45 blocs courts a donné un partage, pas un
 * verdict : à côté de « Totaux calculés par le domaine » — que le nom dit
 * déjà — vivent « la QR-facture exige le NPA et la localité » et « pièce
 * émise hors TVA (art. 10 LTVA) », qu'aucun nom ne portera jamais. Trier
 * l'utile de l'inutile reste hors de portée d'un détecteur ; le VOLUME, lui,
 * se compte.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Il compte des lignes, il ne lit pas. Un commentaire de cinq lignes qui ne
 * dit rien passe ; un commentaire de vingt-cinq lignes qui sauve une heure
 * échoue. C'est un BUDGET, pas un juge — et c'est délibéré : un détecteur qui
 * prétendrait trier le commentaire utile de l'inutile crierait faux dès le
 * premier jour, et un audit qui crie faux cesse d'être lu.
 *
 * Il ne voit pas non plus le gabarit ni les feuilles de style : `<!-- -->` et
 * les blocs des feuilles de style ne sont pas comptés. Le coût de lecture est
 * d'abord dans son script, et c'est là que les 403 lignes étaient.
 *
 * Le geste qu'il attend n'est JAMAIS d'effacer. C'est de déplacer : l'histoire
 * vers la Fabrique, la règle vers `*.rules.ts`, et le reste vers un NOM. Voir
 * `.claude/skills/comment-budget`.
 */

/* Les racines viennent du profil : ce garde-fou ne connaît que des RÔLES,
   et c'est ce qui lui permet de changer de dépôt sans être rouvert. */
const SCANNED = layer('display')
const BASELINE = 'scripts/comments-baseline.json'

/**
 * Les seuils, choisis sur la distribution réelle et non sur une opinion.
 *
 * Médiane 16, troisième quartile 38, neuvième décile 68. `PROSE_MAX` à 60
 * laisse donc passer plus de huit fichiers sur dix et ne désigne que la queue.
 * `BLOCK_MAX` à 20 : la médiane du plus long bloc est à 11 lignes.
 */
const PROSE_MAX = 60
const BLOCK_MAX = 20

const reasons = {}
const counts = {}
let scanned = 0
let prose = 0
let code = 0

for (const file of walkFiles(SCANNED, { extensions: ['.ts', '.vue'] })) {
  const script = file.endsWith('.vue')
    ? sfcScript(file)
    : { code: readFileSync(file, 'utf8'), lineOffset: 0 }
  if (!script) continue
  scanned++
  const { total, longest } = commentLines(script.code)
  prose += total
  code += script.code.split('\n').length

  /* Le compte EXACT, et pour TOUS les fichiers — pas une appartenance à un
     ensemble. La première version enregistrait `{ verbose: 1 }` pour les seuls
     fichiers au-dessus des seuils : un fichier déjà listé pouvait donc passer
     de 403 à 800 lignes de prose sans que rien ne rougisse, et les 514 blocs
     courts du reste de la couche n'étaient comptés nulle part. Un cliquet qui
     gèle une liste ne gèle pas une quantité. */
  const key = relative(process.cwd(), file)
  counts[key] = { prose: total }

  const why = []
  if (total > PROSE_MAX) why.push(`${total} lignes de commentaire > ${PROSE_MAX}`)
  if (longest > BLOCK_MAX) why.push(`un bloc de ${longest} lignes d'un seul tenant > ${BLOCK_MAX}`)
  if (why.length) reasons[key] = why
}

/* Un audit vert sur zéro fichier est le faux vert le plus courant qui soit. */
if (scanned === 0) {
  console.error(`✗ Aucun fichier lu dans ${SCANNED.join(', ')} — le chemin est-il le bon ?`)
  process.exit(1)
}

reportAndRatchet({
  title: '📝 Commentaires — un écran qui se lit dans sa prose plutôt que dans son code',
  script: 'audit:comments',
  baseline: BASELINE,
  counts,
  detail: (file) => reasons[file] ?? [],
  summary:
    `${Object.keys(reasons).length} fichier(s) au-dessus des seuils, ` +
    `sur ${scanned} lus — ${prose} lignes de commentaire pour ${code} de code ` +
    `(${((100 * prose) / code).toFixed(1)} %). Le cliquet, lui, tient les ${scanned}.`,
  onGrowth:
    "De la prose est ENTRÉE dans un écran. Ne SUPPRIMEZ rien :\n" +
    "  déplacez. L'histoire d'une panne va dans la Fabrique (/fabrique--feedback)\n" +
    "  et dans git ; une règle métier va dans *.rules.ts avec son test ; le reste\n" +
    '  devient un NOM. Voir .claude/skills/comment-budget.',
})
