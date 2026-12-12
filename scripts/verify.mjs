#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { CHECKS } from './verify.checks.mjs'

export { CHECKS }

/**
 * Le plancher : les vérifications qu'on ne rend jamais sans.
 *
 * La liste vit dans `verify.checks.mjs` et nulle part ailleurs. Le hook de fin
 * de tour (`scripts/hooks/verify-before-stop.mjs`) l'importe d'ici plutôt que
 * de la recopier : deux listes de contrôles finiraient par différer, et c'est
 * exactement la classe de défaut que la moitié des audits existent pour
 * attraper. Le commentaire d'`apiBase()` disait « exportée plutôt que
 * recopiée » ; elle avait été recopiée, et deux écrans sont partis chercher
 * l'API à la mauvaise adresse.
 *
 * Ce fichier-ci se porte d'un projet à l'autre ; la liste, non — voir
 * `verify.checks.mjs`.
 *
 * Ce qui n'y est pas est délibéré : `typecheck` (11 paquets) et les tests
 * fonctionnels (une base Postgres) coûtent trop cher pour une fin de tour. Ils
 * tournent en pré-commit et en intégration continue, où le temps est disponible.
 */
/** Rend la liste des contrôles en échec, vide si tout passe. */
export function runChecks(cwd = process.cwd()) {
  const failed = []
  /* Un contrôle que `package.json` ne connaît pas est un ROUGE, pas une
     absence : dans un projet qui vient d'hériter de ce fichier, c'est ce qui
     dit lesquels restent à brancher — plutôt qu'un « Command not found » de
     pnpm, ou pire, un plancher qui se tait sur ce qu'il ne fait pas. */
  const known = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')).scripts ?? {}
  for (const [script, meaning] of CHECKS) {
    if (!(script in known)) {
      failed.push([script, `${meaning} — non branché : ce script n'existe pas dans package.json`])
      continue
    }
    try {
      execFileSync('pnpm', [script], { cwd, stdio: 'pipe' })
    } catch {
      failed.push([script, meaning])
    }
  }
  return failed
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const failed = runChecks()
  if (failed.length === 0) {
    console.log(`✅ Le plancher tient — ${CHECKS.length} vérifications.`)
    process.exit(0)
  }
  for (const [script, meaning] of failed) {
    console.error(`✗ pnpm ${script} — ${meaning}`)
  }
  console.error('\nLancez le script fautif seul pour lire son détail.')
  process.exit(1)
}
