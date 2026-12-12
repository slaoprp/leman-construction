import env from '#start/env.js'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  connection: 'master',
  connections: {
    master: {
      client: 'pg',
      connection: {
        host: env.get('MASTER_DB_HOST'),
        port: Number(env.get('MASTER_DB_PORT') ?? 5432),
        user: env.get('MASTER_DB_USER'),
        password: env.get('MASTER_DB_PASSWORD'),
        database: env.get('MASTER_DB_NAME'),
        ssl:
          env.get('MASTER_DB_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
      },
      migrations: {
        paths: ['database/migrations/master'],
      },
    },
    /*
     * Les bases des organisations servent les requêtes par `TenantDbManager`
     * (un pool par locataire). Cette connexion-ci ne sert qu'à les MIGRER, une
     * à une, en la pointant sur la base visée :
     *
     *   TENANT_DB_NAME=org_acme node ace.js migration:run --connection=tenant --force
     *
     * Absente jusqu'au 2026-10-18 : rien ne pouvait créer `recipes`
     * ni `usage_events` dans la base d'une organisation, et ses
     * routes échouaient toutes. Les autres réglages reprennent ceux de la base
     * maître quand ils ne sont pas donnés.
     */
    tenant: {
      client: 'pg',
      connection: {
        host: env.get('TENANT_DB_HOST') ?? env.get('MASTER_DB_HOST'),
        port: Number(env.get('TENANT_DB_PORT') ?? env.get('MASTER_DB_PORT') ?? 5432),
        user: env.get('TENANT_DB_USER') ?? env.get('MASTER_DB_USER'),
        password: env.get('TENANT_DB_PASSWORD') ?? env.get('MASTER_DB_PASSWORD'),
        database: env.get('TENANT_DB_NAME'),
        ssl:
          (env.get('TENANT_DB_SSL') ?? env.get('MASTER_DB_SSL')) === 'true'
            ? { rejectUnauthorized: false }
            : false,
      },
      migrations: {
        paths: ['database/migrations/tenant'],
      },
    },
  },
})

export default dbConfig
