import { Client } from 'pg'
import { logger } from '../apps/api/app/infrastructure/logger.js'
import { opsPolicy } from '../apps/api/config/ops.policy.js'

async function pruneUsage() {
  const MASTER_DB_URL = process.env.DATABASE_URL
  if (!MASTER_DB_URL) {
    throw new Error('DATABASE_URL (Master) is required')
  }

  const masterClient = new Client({ connectionString: MASTER_DB_URL })
  await masterClient.connect()

  const retentionDays = opsPolicy.database.retentionDays || 90

  try {
    const orgs = await masterClient.query('SELECT id, db_host, db_port, db_name, db_username FROM organizations')
    
    for (const org of orgs.rows) {
      logger.info({ orgId: org.id, retentionDays }, 'Pruning usage events for tenant')
      
      const tenantClient = new Client({
        host: org.db_host,
        port: org.db_port,
        database: org.db_name,
        user: org.db_username,
      })

      try {
        await tenantClient.connect()
        
        // Supprimer usage_events plus vieux que retentionDays
        // On garde usage_daily_summary indéfiniment (ou avec une autre politique)
        const res = await tenantClient.query(
          `DELETE FROM usage_events 
           WHERE created_at < NOW() - (INTERVAL '1 day' * $1)`,
          [retentionDays]
        )

        logger.info({ orgId: org.id, deletedCount: res.rowCount }, 'Pruning complete')

        await tenantClient.end()
      } catch (err) {
        logger.error({ err, orgId: org.id }, 'Failed to prune usage for tenant')
      }
    }
  } finally {
    await masterClient.end()
  }
}

pruneUsage().catch(console.error)
