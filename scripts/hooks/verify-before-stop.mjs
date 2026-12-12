#!/usr/bin/env node
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { runChecks } from '../verify.mjs'

/**
 * Le plancher : on ne rend pas la main sur du rouge.
 *
 * ── Pourquoi un hook, et pas une phrase dans CLAUDE.md ───────────────────
 *
 * `CLAUDE.md` est LU. Il doit gagner l'attention contre tout le reste du
 * contexte, et il la perd parfois — c'est ainsi que `waitForTenant` a été
 * corrigé dans `invitation.spec.ts` le matin et laissé intact dans
 * `billing.spec.ts` l'après-midi, alors que la leçon était écrite.
 *
 * Un hook s'EXÉCUTE. Il ne dépend d'aucune attention, ne se fatigue pas en fin
 * de longue session, et rend un verdict binaire. C'est la seule chose de ce
 * dossier dont la fiabilité ne se discute pas.
 *
 * ── Ce qu'il fait tourner, et pourquoi si peu ────────────────────────────
 *
 * Quatre audits et le montage des quinze écrans : 3,5 s, mesurées. Volontairement
 * pas `typecheck` (11 paquets), pas les tests fonctionnels (une base Postgres) —
 * un garde qui coûte une minute finit contourné, et un garde contourné est pire
 * qu'aucun garde, parce qu'il donne l'illusion d'un plancher.
 *
 * Le lourd reste où il est : en pré-commit et en intégration continue.
 */

/** Ce que la session dit d'elle-même, sur l'entrée standard. */
function readPayload() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    return {}
  }
}

const payload = readPayload()
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

/*
 * Une seule interruption par tour.
 *
 * `stop_hook_active` vaut vrai quand la reprise en cours vient DÉJÀ de ce hook.
 * Bloquer à nouveau ferait tourner la boucle indéfiniment sur un audit qui,
 * lui, ne changera pas d'avis. On laisse donc passer : le rouge a été dit une
 * fois, et il sera redit au prochain changement de fichier.
 */
if (payload.stop_hook_active) process.exit(0)

/**
 * La sortie explicite, demandée en toutes lettres par la personne.
 *
 * Elle vit dans le dernier message humain de la transcription, et nulle part
 * ailleurs : un garde qu'on peut désactiver depuis le code cesse d'être un
 * garde. Ici, seule la personne peut l'ouvrir, et seulement pour ce tour-là.
 */
function userAskedToSkip(transcriptPath) {
  if (!transcriptPath) return false
  try {
    const lines = readFileSync(transcriptPath, 'utf8').trim().split('\n')
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const entry = JSON.parse(lines[i])
      if (entry.type !== 'user') continue
      const content = entry.message?.content
      const text =
        typeof content === 'string'
          ? content
          : (content ?? []).map((part) => part.text ?? '').join(' ')
      return /sans vérification|sans verification|ne vérifie pas|passe les vérifications/i.test(
        text
      )
    }
  } catch {
    /* transcription illisible : on vérifie, plutôt que de laisser passer */
  }
  return false
}

if (userAskedToSkip(payload.transcript_path)) process.exit(0)

/*
 * Rien n'a bougé, rien à vérifier.
 *
 * Le dépôt propre ne suffit pas comme critère : après un commit l'arbre est
 * propre alors que le travail vient d'être écrit. On retient donc AUSSI le
 * dernier `HEAD` vérifié, dans `.git/` — hors du dépôt, puisque c'est un état
 * de machine et non une décision partagée.
 */
const marker = join(root, '.git', 'claude-last-verified')
let head = ''
let dirty = ''
try {
  head = execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8' }).trim()
  dirty = execSync('git status --porcelain', { cwd: root, encoding: 'utf8' }).trim()
} catch {
  process.exit(0) /* pas un dépôt git : ce hook n'a rien à dire */
}

let verified = ''
try {
  verified = readFileSync(marker, 'utf8').trim()
} catch {
  /* jamais vérifié */
}

if (!dirty && head === verified) process.exit(0)

/* ── Le verdict ────────────────────────────────────────────────────────── */

const failed = runChecks(root)

if (failed.length === 0) {
  try {
    writeFileSync(marker, head)
  } catch {
    /* marqueur non écrit : on revérifiera, ce n'est pas grave */
  }
  process.exit(0)
}

const lines = failed.map(([script, meaning]) => `  ✗ pnpm ${script} — ${meaning}`)
console.error(
  `Le plancher est rouge. Ne rends pas la main dessus.\n\n${lines.join('\n')}\n\n` +
    `Lis l'échec avant de le relancer : un rouge relancé est un rouge non lu.\n` +
    `Si le garde lui-même se trompe, c'est le garde qu'il faut corriger — pas le contourner.`
)
process.exit(2)
