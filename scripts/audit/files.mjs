import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from '@vue/compiler-sfc'

/**
 * Parcourir l'arbre et ouvrir un composant — une fois, pour tous les audits.
 *
 * ── Pourquoi ce fichier existe ───────────────────────────────────────────
 *
 * Quatre audits écrits le même jour — `silence`, `signature`, `states`,
 * `components` — portaient chacun leur propre `walkFiles`, et trois d'entre
 * eux leur propre extraction du bloc `<script>` d'un SFC. Quatre copies de la
 * même chose, avec déjà des divergences : l'un ignorait `build`, les autres
 * non ; l'un rendait un décalage de lignes, l'autre pas.
 *
 * C'est exactement le défaut que la moitié de ces audits existent pour
 * attraper — `apiBase()` portait le commentaire « exportée plutôt que
 * recopiée » et avait été recopiée. Un outil qui ne s'applique pas à lui-même
 * n'a aucune autorité.
 */

/** Ce qu'aucun audit ne veut lire : des dépendances et des sorties de build. */
const IGNORED_DIRECTORIES = new Set(['node_modules', 'dist', 'build', '.git', 'coverage'])

/**
 * Tous les fichiers d'un ensemble de racines, filtrés par extension.
 *
 * Les tests sont écartés par défaut : un `catch` de test n'a pas
 * d'utilisateur, une signature de test n'a pas d'appelant lointain. L'audit
 * qui en veut passe `includeTests`.
 */
export function walkFiles(roots, { extensions = ['.ts', '.vue'], includeTests = false } = {}) {
  const found = []
  const visit = (directory) => {
    for (const name of readdirSync(directory)) {
      if (IGNORED_DIRECTORIES.has(name)) continue
      const path = join(directory, name)
      if (statSync(path).isDirectory()) visit(path)
      else if (extensions.some((extension) => path.endsWith(extension))) {
        if (/\.d\.ts$/.test(path)) continue
        if (!includeTests && /\.(spec|test)\.ts$/.test(path)) continue
        found.push(path)
      }
    }
  }
  for (const root of roots) visit(root)
  return found
}

/**
 * Le TypeScript d'un fichier, `.vue` compris.
 *
 * Rend `null` pour un composant sans script — un `.vue` purement présentatif
 * existe, et ce n'est pas une anomalie à signaler.
 *
 * `lineOffset` est le nombre de lignes AVANT le bloc `<script>` : sans lui, un
 * audit signale la ligne 40 d'un fragment au lieu de la ligne 260 du fichier
 * qu'on ouvre, et le rapport devient inutilisable.
 */
export function sfcScript(file) {
  const source = readFileSync(file, 'utf8')
  if (!file.endsWith('.vue')) return { code: source, lineOffset: 0, source }
  const { descriptor } = parse(source, { filename: file })
  const block = descriptor.scriptSetup ?? descriptor.script
  if (!block) return null
  return {
    code: block.content,
    lineOffset: source.slice(0, block.loc.start.offset).split('\n').length - 1,
    source,
  }
}

/** Le gabarit d'un composant, ou une chaîne vide s'il n'en a pas. */
export function sfcTemplate(file) {
  const source = readFileSync(file, 'utf8')
  const { descriptor } = parse(source, { filename: file })
  return descriptor.template?.content ?? ''
}

/**
 * L'arbre du gabarit, ou `null` s'il n'y en a pas.
 *
 * Le texte brut suffit tant qu'on cherche une sous-chaîne ; il ne suffit plus
 * dès qu'il faut distinguer un attribut STATIQUE d'une directive, parce que la
 * différence est justement ce que le compilateur, lui, a déjà tranché.
 */
export function sfcTemplateAst(file) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  return descriptor.template?.ast ?? null
}
