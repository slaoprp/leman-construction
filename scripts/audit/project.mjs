import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Le profil du projet : la SEULE chose à éditer quand ce dossier change de dépôt.
 *
 * ── Pourquoi cette pièce existe ──────────────────────────────────────────
 *
 * Les audits de ce dépôt portaient chacun ses chemins en dur —
 * `apps/admin/src`, `packages/frontend-core/src`, `scripts`. Chaque garde-fou
 * était donc une pièce de Diagflows, et le porter ailleurs voulait dire
 * rouvrir chaque fichier pour y corriger deux constantes. C'est ce qui rend un
 * outillage non transférable : non pas sa complexité, mais le fait que sa
 * connaissance du projet soit RÉPANDUE au lieu d'être RANGÉE.
 *
 * C'est l'hexagone appliqué à l'outillage. `.claude/` et `scripts/` sont le
 * domaine : ils parlent de RÔLES — la couche d'affichage, le domaine, les
 * adaptateurs, l'outillage. `.claude/project.json` est l'adaptateur : lui seul
 * sait que la couche d'affichage de CE projet vit dans `apps/admin/src`.
 *
 * Coller `.claude/` dans un autre dépôt et n'y corriger qu'un fichier : c'est
 * la promesse, et c'est ce module qui la tient.
 *
 * ── Pourquoi du JSON, sans commentaire ───────────────────────────────────
 *
 * Contre l'usage de ce dépôt, où le POURQUOI vit à côté de la chose. Mais ce
 * fichier-ci ne porte aucun pourquoi : il porte des faits — où vivent les
 * couches, comment s'appellent les commandes. Le pourquoi est ICI, dans le
 * lecteur, où il ne se recopie pas d'un projet à l'autre. Et du JSON se lit
 * par n'importe quel outil et par n'importe quel agent, sans analyseur.
 *
 * ── Ce qu'il ne fait pas ─────────────────────────────────────────────────
 *
 * Il ne devine rien. Une couche absente du profil est une ERREUR, pas un
 * ensemble vide : un audit qui se croit vert parce qu'il n'a rien lu est le
 * faux vert le plus courant qui soit, et c'est précisément ce que ce dépôt a
 * mesuré chez lui-même. Un chemin déclaré qui n'existe pas est signalé aussi —
 * un projet qui a renommé `apps/` doit le dire, pas le découvrir six mois plus
 * tard devant un cliquet à zéro.
 */

const PROFILE = '.claude/project.json'

let cached = null

/** Le profil, lu une fois. */
export function projectProfile(cwd = process.cwd()) {
  if (cached) return cached
  const path = join(cwd, PROFILE)
  if (!existsSync(path)) {
    throw new Error(
      `Profil de projet introuvable : ${PROFILE}\n` +
        "  C'est le fichier qui dit où vivent les couches de CE dépôt. Sans lui,\n" +
        '  les audits ne savent pas quoi lire — et lire zéro fichier en silence\n' +
        '  serait pire que de refuser.'
    )
  }
  try {
    cached = JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    throw new Error(`${PROFILE} est illisible : ${error.message}`)
  }
  return cached
}

/**
 * Les racines d'une couche, vérifiées.
 *
 * Rend les chemins qui existent, et refuse si la couche est déclarée vide ou
 * si AUCUN de ses chemins n'existe. Un chemin déclaré manquant est dit sans
 * faire échouer : un projet peut n'avoir qu'une application là où celui-ci en
 * a deux, et ce n'est pas une faute.
 */
export function layer(name, cwd = process.cwd()) {
  const profile = projectProfile(cwd)
  const declared = profile.layers?.[name]
  if (!Array.isArray(declared) || declared.length === 0) {
    throw new Error(
      `${PROFILE} ne déclare aucune racine pour la couche « ${name} ».\n` +
        `  Couches connues : ${Object.keys(profile.layers ?? {}).join(', ') || '(aucune)'}`
    )
  }
  const present = declared.filter((root) => existsSync(join(cwd, root)))
  if (present.length === 0) {
    throw new Error(
      `Aucune racine de la couche « ${name} » n'existe : ${declared.join(', ')}\n` +
        `  Corrigez ${PROFILE} — un audit qui ne lit rien se croit vert.`
    )
  }
  for (const missing of declared.filter((root) => !present.includes(root))) {
    console.warn(`  ⚠ ${PROFILE} déclare « ${missing} » dans « ${name} », qui n'existe pas.`)
  }
  return present
}

/**
 * Les points d'entrée de l'application — là où le cadriciel s'installe.
 *
 * Déclarés et non devinés : `main.ts`, `bootstrap.ts`, `index.tsx`, `app.vue`
 * selon le projet, et un audit qui chercherait le bon nom au hasard finirait
 * par n'en trouver aucun, en silence.
 */
export function entryPoints(cwd = process.cwd()) {
  const profile = projectProfile(cwd)
  const declared = profile.entryPoints
  if (!Array.isArray(declared) || declared.length === 0) {
    throw new Error(`${PROFILE} ne déclare aucun « entryPoints ».`)
  }
  return declared
}

/** Une commande du projet par son rôle — `floor`, `typecheck`, `test`… */
export function command(role, cwd = process.cwd()) {
  return projectProfile(cwd).commands?.[role] ?? null
}
