#!/usr/bin/env node

/*
 * Le point d'entrée des commandes : il enregistre le chargeur TypeScript,
 * puis passe la main à `bin/console.ts`.
 *
 * Il démarrait auparavant sur `IgnitorFactory` — une fabrique de TEST — sans
 * chargeur : `node ace.js` mourait sur le premier import en `.js` d'un fichier
 * `.ts`, et `pnpm dev`, `migration:run` avec lui. Une commande de release
 * EST une commande ace : sans ce fichier, elle ne part pas.
 */
import { register } from 'node:module'

register('ts-node/esm', import.meta.url)

await import('./bin/console.js')
