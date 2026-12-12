#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  fabriqueAvailable,
  fabriqueDir,
  GUARDS_FOLDER,
  noteConcerns,
  pnpmScriptsIn,
  readGuardNotes,
} from './fabrique/vault.mjs'

/**
 * Chaque garde-fou du dépôt a sa raison dans la Fabrique, et chaque raison
 * désigne un garde-fou qui existe.
 *
 * ── La panne ─────────────────────────────────────────────────────────────
 *
 * La boucle s'arrêtait au dépôt. `/guardrail` transformait une panne en
 * vérification exécutable, ici ; la Fabrique du second cerveau portait le
 * POURQUOI de chaque vérification, avec son statut et si la template en
 * hériterait ; et rien ne reliait les deux. Le 2026-09-04, quatre audits
 * (`audit:language`, `audit:instructions`, `audit:structure`, `audit:ux`)
 * tournaient sans qu'aucune note ne dise d'où ils venaient, et une note
 * annonçait `pnpm audit:dependances` — un script qui n'a jamais existé sous ce
 * nom. Un garde-fou dont la raison n'est écrite nulle part devient du
 * folklore ; une raison qui désigne une commande fantôme est une promesse.
 *
 * ── Ce qu'il vérifie ─────────────────────────────────────────────────────
 *
 * Deux listes écrites en entier, comme le demande `CLAUDE.md` :
 *   1. tout script `audit:*` de `package.json` est nommé par une note de
 *      `1. Garde-fous/` — un garde sans sa raison ;
 *   2. toute note `exécutable` n'invoque que des scripts `pnpm` qui existent —
 *      une raison sans son garde ;
 *   3. toute note porte un `statut` connu et un champ `template` — sans eux,
 *      le tableau de bord du vault ment par omission ;
 *   4. aucune note ne se dit `exécutable` en étant branchée NULLE PART. Cette
 *      paire-là est une contradiction : un garde qui s'annonce exécutable et
 *      que rien n'exécute est du folklore avec une commande. Deux notes sur
 *      quarante-deux la portaient, et les deux étaient en réalité des
 *      décisions — `audit:ios` exige macOS et Xcode, `audit:ui` rend deux
 *      verdicts selon l'ordre. Elles disent `manuel` maintenant, et ce mot-là
 *      est une position tenue, pas un trou.
 *
 * ── Ce qu'il ne voit pas ─────────────────────────────────────────────────
 *
 * Il ne lit que sur la machine qui porte le second cerveau : ailleurs (CI,
 * autre poste) il le dit et passe. Ce n'est pas un vert, c'est une abstention,
 * et elle est imprimée en toutes lettres. Il ne juge pas non plus le CONTENU
 * d'une note — qu'elle nomme une vraie panne est la règle d'entrée du vault,
 * tenue par la personne qui l'écrit. Et il ne sait rien de la template : c'est
 * `blueprint:export` qui dit ce qui n'a pas été porté.
 *
 * Et il ne juge pas les notes des AUTRES projets sur ce `package.json`. Le
 * dossier est partagé entre tous les projets du poste ; le 2026-09-04, dix
 * notes écrites le matin par un autre projet annonçaient `pnpm check`, qui
 * existe chez lui, et ce dépôt est passé au rouge sans qu'une ligne n'y ait
 * changé. Une note d'ailleurs est lue pour sa forme (3) et compte comme raison
 * d'un garde d'ici (1) ; sa commande, elle, n'engage que le projet qu'elle
 * nomme dans `origine`. Le nombre de notes ainsi écartées est imprimé, pour
 * qu'un vert ne cache pas un « tout le monde est d'ailleurs ».
 */

const KNOWN_STATUSES = ['exécutable', 'manuel', 'souhaité']

const dir = fabriqueDir()
if (!fabriqueAvailable(dir)) {
  console.log(`⚠ audit:fabrique — vault absent (${dir}) : non applicable sur cette machine, rien n'a été vérifié.`)
  process.exit(0)
}

const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'))
const scripts = pkg.scripts ?? {}
const auditScripts = Object.keys(scripts).filter((name) => name.startsWith('audit:'))
const notes = readGuardNotes(dir)
/* Les notes des autres projets : leur commande n'engage pas ce package.json. */
const ours = notes.filter((note) => noteConcerns(note, pkg.name))
const foreign = notes.length - ours.length

const failures = []

/* Un dossier lu sans y trouver une seule note n'est pas un dossier propre :
   c'est un chemin faux, et le vert qu'il donnerait ne dirait rien. */
if (notes.length === 0) {
  failures.push(`aucune note lue dans ${join(dir, GUARDS_FOLDER)} — le chemin est-il le bon ?`)
}

/* 1. Un garde sans sa raison. */
for (const name of auditScripts) {
  const named = notes.some((note) => pnpmScriptsIn(note.commande).includes(name))
  if (!named) failures.push(`pnpm ${name} n'a aucune note dans ${GUARDS_FOLDER}/ — un garde sans sa raison`)
}

/* 2. Une raison sans son garde — parmi les notes qui parlent de ce dépôt. */
for (const note of ours) {
  if (note.statut !== 'exécutable') continue
  for (const name of pnpmScriptsIn(note.commande)) {
    if (!(name in scripts)) failures.push(`${note.file} annonce « pnpm ${name} », qui n'existe pas dans package.json`)
  }
}

/* 4. Un garde qui s'annonce exécutable et que rien n'exécute. */
for (const note of ours) {
  if (note.statut !== 'exécutable') continue
  const nowhere = !note.branche || /^aucun$/i.test(note.branche.trim())
  if (nowhere) {
    failures.push(
      `${note.file} se dit « exécutable » mais « branché: ${note.branche || '(vide)'} » — ` +
        `un garde que rien n'exécute est du folklore. Branchez-le, ou dites « manuel » avec sa raison`
    )
  }
}

/* 3. La forme que le tableau de bord attend. */
for (const note of notes) {
  if (!KNOWN_STATUSES.includes(note.statut)) {
    failures.push(`${note.file} : statut « ${note.statut || '(vide)'} » inconnu — attendu ${KNOWN_STATUSES.join(' / ')}`)
  }
  if (!note.template) failures.push(`${note.file} : pas de champ « template » — hérite-t-on de ce garde-fou, oui ou non ?`)
}

console.log(
  `🏭 Audit de la Fabrique — ${auditScripts.length} scripts audit:*, ${notes.length} notes de garde-fou` +
    (foreign ? ` (${foreign} d'autres projets : leur commande n'est pas jugée ici)` : '')
)

if (failures.length === 0) {
  console.log('✅ Chaque garde a sa raison, chaque raison a son garde.')
  process.exit(0)
}

for (const failure of failures) console.error(`  ✗ ${failure}`)
console.error(`\n${failures.length} écart(s). Une note s'écrit avec /fabrique--feedback ; une commande fantôme se corrige dans la note.`)
process.exit(1)
