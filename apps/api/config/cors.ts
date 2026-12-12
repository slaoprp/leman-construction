import { defineConfig } from '@adonisjs/cors'
import env from '#start/env.js'

/*
 * Absent jusqu'au 2026-10-18 alors que la middleware CORS était enregistrée :
 * le premier build démarré répondait 500 à TOUTES les requêtes (« Cannot
 * construct CorsMiddleware »).
 *
 * Fermé par défaut en production : seules les origines de `CORS_ORIGINS`
 * (séparées par des virgules) passent. En développement, toute origine est
 * acceptée — le back-office et le site tournent sur leurs propres ports.
 */
const listed = (env.get('CORS_ORIGINS') ?? '')
  .split(',')
  .map((origin: string) => origin.trim())
  .filter(Boolean)

const corsConfig = defineConfig({
  enabled: true,
  origin: listed.length > 0 ? listed : env.get('NODE_ENV') !== 'production',
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  headers: true,
  exposeHeaders: [],
  credentials: true,
  maxAge: 90,
})

export default corsConfig
