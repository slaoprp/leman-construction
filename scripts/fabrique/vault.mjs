import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

/**
 * Où vit la Fabrique, et comment on lit ses notes.
 *
 * La Fabrique est le dossier du second cerveau (un vault Obsidian, local) qui
 * consigne un garde-fou par panne vécue : `30_KNOWLEDGE/Fabrique/`. Ce module
 * est le SEUL endroit qui connaît ce chemin et la forme de ses notes —
 * `audit:fabrique` et `blueprint:export` l'importent tous deux. Deux lecteurs
 * du même dossier qui l'analyseraient chacun à leur façon finiraient par lire
 * deux choses différentes, et c'est précisément la classe de défaut que la
 * moitié des audits de ce dépôt existent pour attraper.
 *
 * Le chemin se surcharge par `FABRIQUE_DIR` : sur une autre machine, ou dans
 * un projet qui a hérité de ces scripts, le vault n'est pas au même endroit.
 */
export const DEFAULT_FABRIQUE_DIR = join(
  homedir(),
  'Archives/Obsidian/Second Brain/30_KNOWLEDGE/Fabrique'
)

export const GUARDS_FOLDER = '1. Garde-fous'
/** La template dont ce dépôt descend : ses notes le concernent au même titre que les siennes. */
export const TEMPLATE_NAME = 'saas-blueprint'
export const FEEDBACK_FOLDER = 'retours'

export function fabriqueDir() {
  return process.env.FABRIQUE_DIR ?? DEFAULT_FABRIQUE_DIR
}

export function fabriqueAvailable(dir = fabriqueDir()) {
  return existsSync(join(dir, GUARDS_FOLDER))
}

/**
 * Le bloc `---` en tête d'une note, lu ligne à ligne.
 *
 * Pas de bibliothèque YAML : les notes n'emploient que `clé: valeur`, avec
 * parfois des guillemets et une liste `[a, b]` pour les tags. Un vrai parseur
 * accepterait bien plus, et ce qu'il accepterait de plus ne serait relu par
 * personne. Les guillemets d'enveloppe sont retirés, rien d'autre n'est
 * interprété.
 */
export function readFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!match) return {}
  const out = {}
  for (const line of match[1].split(/\r?\n/)) {
    const at = line.indexOf(':')
    if (at <= 0) continue
    const key = line.slice(0, at).trim()
    let value = line.slice(at + 1).trim()
    if (/^".*"$/.test(value) || /^'.*'$/.test(value)) value = value.slice(1, -1)
    out[key] = value
  }
  return out
}

/** Une note de garde-fou : son fichier, et les champs que le tableau de bord lit. */
export function readGuardNotes(dir = fabriqueDir()) {
  const folder = join(dir, GUARDS_FOLDER)
  if (!existsSync(folder)) return []
  return readdirSync(folder)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => {
      const meta = readFrontmatter(readFileSync(join(folder, name), 'utf8'))
      return {
        file: `${GUARDS_FOLDER}/${name}`,
        statut: meta.statut ?? '',
        branche: meta['branché'] ?? '',
        commande: meta.commande ?? '',
        template: meta.template ?? '',
        origine: meta.origine ?? '',
      }
    })
}

/**
 * Une note concerne ce dépôt quand son `origine` le nomme, nomme la template
 * dont il descend, ou ne dit rien du tout.
 *
 * Le dossier est PARTAGÉ : chaque projet du poste y écrit ses garde-fous, et
 * `origine` dit lequel (« KittFlair 2026-09-04 », « Saas-blueprint 2026-06-14 ·
 * durci sur Diagflows 2026-08-17 »). Une note d'un autre projet promet une
 * commande dans SON `package.json`, pas dans celui-ci — la lire comme une
 * promesse d'ici, c'est ce que `audit:fabrique` a fait le 2026-09-04, et dix
 * notes écrites le matin par un autre projet ont mis ce dépôt au rouge sans
 * qu'une ligne n'y ait changé.
 *
 * Sans `origine`, la note est tenue pour nôtre : l'oubli du champ ne doit pas
 * faire disparaître une vérification.
 */
export function noteConcerns(note, projectName) {
  const origin = note.origine.toLowerCase()
  if (!origin) return true
  return origin.includes(projectName.toLowerCase()) || origin.includes(TEMPLATE_NAME)
}

/** Les notes de retour, la plus récente en premier — c'est elle qu'une PR cite. */
export function readFeedbackNotes(dir = fabriqueDir()) {
  const folder = join(dir, FEEDBACK_FOLDER)
  if (!existsSync(folder)) return []
  return readdirSync(folder)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .reverse()
    .map((name) => ({ file: `${FEEDBACK_FOLDER}/${name}`, path: join(folder, name) }))
}

/**
 * Les scripts `pnpm` qu'une commande de note invoque : `pnpm proto:extract
 * puis pnpm audit:ui` en nomme deux. C'est ce qui permet de vérifier qu'une
 * note « exécutable » désigne des commandes qui existent vraiment.
 */
export function pnpmScriptsIn(command) {
  return [...command.matchAll(/\bpnpm\s+([A-Za-z0-9:_-]+)/g)].map((m) => m[1])
}
