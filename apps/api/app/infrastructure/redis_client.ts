import { Redis } from 'ioredis'

let redisUrl: string | undefined

try {
  // Dynamic import to prevent boot in test environment if #start/env imports Adonis
  const envModule = await import('#start/env.js')
  redisUrl = envModule.default.get('REDIS_URL')
} catch {
  // Running in test environment without Adonis boot or file missing
  redisUrl = process.env.REDIS_URL
}

/*
 * `lazyConnect` : la connexion s'ouvre à la première commande, pas au chargement
 * du module. Sans lui, toute commande ace qui charge les routes —
 * `migration:run`, la commande de release — gardait un client Redis ouvert et
 * ne rendait jamais la main quand Redis ne répondait pas.
 */
export const redisClient = redisUrl
  ? new Redis(redisUrl, { lazyConnect: true })
  : new Redis({ lazyConnect: true })
