#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { basename, relative } from 'node:path'
import { walkFiles } from './audit/files.mjs'
import { reportAndRatchet } from './audit/ratchet.mjs'
import { layer } from './audit/project.mjs'

/**
 * Un composant que personne n'importe.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * Neuf composants — six au back-office, trois sur le terrain — soit **719
 * lignes**, ne sont référencés par aucun écran, aucun test, aucune capture de
 * maquette. Ils compilent, ils sont typés, ils ont l'air vivants. Le pire est
 * `DataTable` (207 lignes) : il a un homonyme VIVANT à côté, `DataGrid`,
 * employé par dix écrans. On corrige le mauvais fichier avant de s'en
 * apercevoir.
 *
 * ── Pourquoi rien ne le voyait ───────────────────────────────────────────
 *
 * Chaque vérification de ce dépôt regarde ce qui EST rendu. `audit:ux` lit les
 * gabarits des écrans — un composant que personne ne monte n'a pas de contrôle
 * à juger. `test:admin` monte les écrans — pas les orphelins. `proto:diff`
 * compare des rendus — un orphelin n'en produit aucun. `typecheck` compile un
 * fichier isolé sans se plaindre, c'est son travail. Et le paquet est
 * arborescent : le code mort ne pèse même pas sur ce qu'on livre, donc rien ne
 * réclame jamais son retrait.
 *
 * Le coût n'est pas la taille, c'est la CONFIANCE : un fichier mort se lit
 * comme du code vivant, se corrige, se met à jour, et se cite en exemple.
 *
 * ── Ce qui est compté ────────────────────────────────────────────────────
 *
 * Un `.vue` dont le nom de base n'apparaît nulle part ailleurs dans `apps/`
 * ou `packages/` — ni import, ni balise, ni chaîne. Volontairement
 * grossier dans le sens PERMISSIF : une seule mention, même en commentaire,
 * suffit à ne pas signaler. Un composant chargé dynamiquement par un nom
 * calculé échapperait à un test plus fin et serait supprimé à tort ; ici il
 * suffit qu'il soit nommé une fois quelque part.
 *
 * Les points d'entrée n'ont pas d'importateur par construction — `App.vue`,
 * les écrans montés par le routeur, les gabarits — et sont exclus par leur
 * emplacement, pas par une liste de noms qui se périmerait.
 *
 * ── Ce qu'il ne fait pas ─────────────────────────────────────────────────
 *
 * Il ne supprime rien. Un orphelin peut être un chantier en cours ; c'est une
 * décision de personne, pas de script. Il interdit seulement qu'il y en ait un
 * de plus, et rend la liste impossible à oublier.
 */

/* Les racines viennent du profil (`.claude/project.json`) : ce garde-fou ne
   connaît que des RÔLES, et change de dépôt sans être rouvert. */
const SCANNED = layer('display')
/*
 * Où l'on cherche une mention : le CODE, et pas l'outillage.
 *
 * `scripts/` en faisait partie dans la première version, et le premier essai
 * n'a rien trouvé : l'en-tête de CE fichier nomme les six orphelins pour
 * expliquer la panne, et sa propre prose les faisait passer pour vivants. Un
 * audit qui se lit lui-même se donne raison.
 */
const HAYSTACKS = ['apps', 'packages']
const BASELINE = 'scripts/orphans-baseline.json'

/**
 * Ce qui n'a pas d'importateur par nature : la racine de l'application, les
 * écrans que le routeur monte par chemin, les gabarits de mise en page.
 */
const ENTRY_POINTS = /(^|\/)(App\.vue$|views\/|layouts\/|pages\/)/

/**
 * Une VUE que plus aucune route ne monte.
 *
 * L'exemption ci-dessus était trop large : elle tenait toute vue pour un point
 * d'entrée, alors qu'une vue n'en est un que tant qu'une route la nomme. Le
 * 2026-09-09, fermer l'inscription libre a retiré la route de `SignupView` — et
 * l'audit n'a rien vu. Un écran entier devenu injoignable, invisible pour le
 * garde des orphelins.
 *
 * Mesuré : 59 vues, **1** que le routeur ne nomme pas, et c'est exactement
 * celle-là. Zéro faux positif.
 *
 * On cherche par NOM de fichier dans les routeurs seulement : un import
 * paresseux s'écrit `() => import("@/views/X.vue")`, donc le nom y figure, et
 * chercher ailleurs ferait passer pour montée une vue seulement citée dans un
 * test ou un commentaire.
 */
const ROUTERS = /(^|\/)router(\/|\.ts$)/

/*
 * Une story Storybook n'est pas une mention : elle monte le composant dans un
 * catalogue, pas dans l'application. Le 2026-09-11, quatre stories écrites sur
 * `StatusBadge`, `KpiTile`, `StatChips` et `StatusPill` ont fait passer ces
 * quatre orphelins pour vivants, et le cliquet a demandé d'enregistrer une
 * dette « soldée » que personne n'avait soldée. Un catalogue de composants
 * morts, c'est la panne d'origine (un fichier mort qui se lit comme du code
 * vivant) avec une vitrine en plus.
 */
const STORIES = /\.stories\.ts$/

const referenceText = HAYSTACKS.flatMap((root) =>
  walkFiles([root], { extensions: ['.ts', '.vue', '.mjs', '.html'], includeTests: true })
)
  .filter((file) => !STORIES.test(file))
  .map((file) => ({ file, text: readFileSync(file, 'utf8') }))

const routerText = walkFiles(SCANNED, { extensions: ['.ts'] })
  .filter((file) => ROUTERS.test(relative(process.cwd(), file)))
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n')

const counts = {}
const details = {}
for (const file of walkFiles(SCANNED, { extensions: ['.vue'] })) {
  const key = relative(process.cwd(), file)
  const name = basename(file, '.vue')

  /* Une vue vit par sa route. Aucune route ne la nomme : elle est injoignable,
     quoi qu'en dise l'exemption des points d'entrée. */
  if (/(^|\/)views\//.test(key) && !new RegExp(`\\b${name}\\b`).test(routerText)) {
    counts[key] = { orphan: 1 }
    details[key] = ['aucune route ne la monte']
    continue
  }

  if (ENTRY_POINTS.test(key)) continue
  const mentioned = referenceText.some(
    (candidate) => candidate.file !== file && new RegExp(`\\b${name}\\b`).test(candidate.text)
  )
  if (!mentioned) {
    counts[key] = { orphan: 1 }
    details[key] = [`${readFileSync(file, 'utf8').split('\n').length} lignes, aucune mention ailleurs`]
  }
}

reportAndRatchet({
  title: '👻 Orphelins — les composants que personne n’importe',
  script: 'audit:orphans',
  baseline: BASELINE,
  counts,
  detail: (file) => details[file],
  summary: `Total : ${Object.keys(counts).length} composant(s) orphelin(s)`,
  onGrowth:
    "Un composant de plus n'est monté par personne. Branchez-le, ou supprimez-le —\n" +
    '  un fichier mort se lit comme du code vivant, et se corrige à sa place.',
})
