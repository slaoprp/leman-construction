import 'reflect-metadata'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { Ignitor } from '@adonisjs/core'

/**
 * Charge le `.env` racine du monorepo AVANT que l'Ignitor ne boote.
 *
 * Pourquoi c'est nécessaire :
 *   `pnpm dev` lance `node --env-file=../../.env ace.js serve --watch`.
 *   L'assembler AdonisJS spawn ensuite un process ENFANT pour exécuter ce
 *   fichier, et `--env-file` NE SE PROPAGE PAS — donc PORT, MASTER_DB_*,
 *   etc. seraient absents et le serveur bind sur un port aléatoire.
 *
 * `process.loadEnvFile()` est l'équivalent natif Node 22 de `--env-file`.
 * Idempotent (n'écrase pas les vars déjà présentes dans process.env), donc
 * safe dans toutes les topologies de spawn (CI, prod, watch, …).
 */
const __dirname = dirname(fileURLToPath(import.meta.url))
try {
  process.loadEnvFile(resolve(__dirname, '../../../.env'))
} catch {
  // Silencieux — le fichier peut être absent en CI / prod (vars depuis l'host)
}

/**
 * Traduit les vars d'env namespacées vers les vars génériques qu'AdonisJS
 * lit directement depuis `process.env` (le listener interne du framework
 * honore `PORT` / `HOST`, pas nos clés de schéma).
 *
 * Le `.env` racine n'exporte QUE `BACKEND_PORT` / `BACKEND_HOST` pour
 * empêcher les noms génériques de leak vers d'autres outils dev (Nuxt
 * squatterait PORT). cf. saas-factory `docs/ports-and-env.md`.
 */
if (process.env.BACKEND_PORT && !process.env.PORT) {
  process.env.PORT = process.env.BACKEND_PORT
}
if (process.env.BACKEND_HOST && !process.env.HOST) {
  process.env.HOST = process.env.BACKEND_HOST
}

process.on('unhandledRejection', (reason) => {
  console.error('🔥 UNHANDLED REJECTION:', reason)
})

process.on('uncaughtException', (err) => {
  console.error('🔥 UNCAUGHT EXCEPTION:', err)
})

new Ignitor(new URL('../', import.meta.url)).httpServer().start()
