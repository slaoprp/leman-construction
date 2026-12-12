#!/usr/bin/env node
/**
 * « Dépendances à jour » — la seule formulation qui se vérifie.
 *
 * Le dépôt n'avait aucun contrôle : `pnpm audit` rendait 108 alertes le jour
 * où on le lui a demandé pour la première fois, dont six critiques. Rien ne
 * l'avait jamais lancé, donc rien ne l'avait jamais dit.
 *
 * Ce script ne regarde QUE les dépendances de production (`--prod`) et ne
 * s'alarme qu'à partir de « high ». C'est délibéré : un contrôle qui hurle sur
 * une faille de `vitest --ui` — un serveur qu'aucune machine de production ne
 * démarre — est un contrôle qu'on apprend à ignorer, et c'est alors la vraie
 * alerte qui passe. Ce qui reste dehors est écrit noir sur blanc dans
 * `EXCEPTIONS` ci-dessous, avec sa raison et ce qui la lèvera.
 */
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

/**
 * Ce qu'on accepte de laisser passer, et pourquoi.
 *
 * Une exception sans date de péremption est une exception qu'on oublie : la
 * colonne `leve_par` dit ce qu'il faudra faire, pas « un jour ».
 */
const EXCEPTIONS = [
  {
    paquet: 'lodash.set',
    pourquoi:
      "Aucune version corrigée n'existe (l'avis dit `<0.0.0`). Arrive par " +
      '`@adonisjs/auth > @japa/api-client > api-contract-validator`, qui ne tourne ' +
      "que dans les tests fonctionnels : aucun code de production ne l'appelle.",
    leve_par: 'la disparition de `api-contract-validator` de l’arbre de @japa/api-client',
  },
  {
    paquet: 'braces',
    pourquoi:
      "Aucune version corrigée n'existe (`<0.0.0`). Arrive par " +
      '`@adonisjs/auth > @adonisjs/presets > @adonisjs/assembler > cpy > micromatch`, ' +
      "l'outillage de build et de génération d'Adonis : il ne lit jamais une entrée de requête.",
    leve_par: 'une version de @adonisjs/assembler qui ne dépend plus de `cpy`/`micromatch` 4',
  },
  {
    paquet: '@faker-js/faker',
    pourquoi:
      'Corrigé en 10.5, mais @adonisjs/lucid 21.8.2 déclare `^9.9.0` : forcer la ' +
      'majeure casserait ses fabriques. Faker ne sert qu’aux fabriques de modèles ' +
      '(graines, tests) ; aucune route ne l’atteint, et le blueprint n’en importe pas.',
    leve_par: 'une version de @adonisjs/lucid qui accepte @faker-js/faker ≥ 10.5',
  },
]

const ignorables = new Set(EXCEPTIONS.map((e) => e.paquet))

const out = await run('pnpm', ['audit', '--prod', '--json'], {
  maxBuffer: 64 * 1024 * 1024,
}).then(
  (r) => r.stdout,
  /* `pnpm audit` sort en code 1 dès qu'il trouve quelque chose : c'est son
     mode normal de fonctionnement, pas une panne. Le rapport est sur stdout
     dans les deux cas. */
  (e) => e.stdout
)

let report
try {
  report = JSON.parse(out)
} catch {
  console.error("Le rapport de `pnpm audit` n'est pas du JSON — audit interrompu.")
  console.error(out.slice(0, 2000))
  process.exit(2)
}

const graves = Object.values(report.advisories ?? {}).filter((a) =>
  ['high', 'critical'].includes(a.severity)
)

const reported = graves.filter((a) => !ignorables.has(a.module_name))
const ecartes = graves.filter((a) => ignorables.has(a.module_name))

for (const a of ecartes) {
  const exception = EXCEPTIONS.find((e) => e.paquet === a.module_name)
  console.log(`· toléré — ${a.module_name} : ${exception.pourquoi}`)
}

if (reported.length === 0) {
  console.log(`\n✅ Aucune faille grave dans les dépendances de production.`)
  process.exit(0)
}

console.error(`\n❌ ${reported.length} faille(s) grave(s) en production :\n`)
for (const a of reported) {
  const paths = [...new Set(a.findings.flatMap((f) => f.paths))].slice(0, 3)
  console.error(`  [${a.severity}] ${a.module_name} ${a.vulnerable_versions}`)
  console.error(`      ${a.title}`)
  console.error(`      corrigé en ${a.patched_versions}`)
  for (const c of paths) console.error(`      via ${c}`)
  console.error(`      ${a.url ?? ''}\n`)
}
console.error(
  'Deux façons de refermer : monter la dépendance directe, ou — quand elle est\n' +
    'transitive — poser une entrée dans `pnpm.overrides` du `package.json` racine.\n' +
    "Si ni l'une ni l'autre n'est possible, ajoutez une exception DOCUMENTÉE en tête\n" +
    'de ce fichier plutôt que de désarmer le contrôle.'
)
process.exit(1)
