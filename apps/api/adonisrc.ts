import { defineConfig } from '@adonisjs/core/app'

export default defineConfig({
  assetsBundler: false,
  /*
   * Ce que `tsc` n'emporte pas. Sans cette ligne, le build démarrait et
   * mourait aussitôt sur `reserve_quota.lua` introuvable — la condition 5 de
   * la première mise en ligne (Fabrique, `mise-en-ligne-premiere-fois`).
   */
  metaFiles: [{ pattern: 'app/**/*.lua', reloadServer: false }],
  preloads: [
    () => import('#start/kernel.js'),
    () => import('#start/routes.js'),
    () => import('#start/observability.js'),
    () => import('#start/tracing.js'),
    () => import('#start/dashboard.js'),
    () => import('#start/feature_flags.js'),
    () => import('#start/quota.js'),
  ],
  providers: [
    () => import('@adonisjs/core/providers/app_provider'),
    () => import('@adonisjs/core/providers/hash_provider'),
    () => import('@adonisjs/core/providers/repl_provider'),
    () => import('@adonisjs/cors/cors_provider'),
    () => import('@adonisjs/lucid/database_provider'),
    () => import('@adonisjs/auth/auth_provider'),
  ],
  commands: [
    () => import('@adonisjs/core/commands'),
    () => import('@adonisjs/lucid/commands'),
  ],
})
