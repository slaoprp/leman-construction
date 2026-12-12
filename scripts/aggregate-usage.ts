import { Client } from 'pg'
import { logger } from '../apps/api/app/infrastructure/logger.js'

async function aggregateUsage() {
  const MASTER_DB_URL = process.env.DATABASE_URL
  if (!MASTER_DB_URL) {
    throw new Error('DATABASE_URL (Master) is required')
  }

  const masterClient = new Client({ connectionString: MASTER_DB_URL })
  await masterClient.connect()

  try {
    const orgs = await masterClient.query('SELECT id, db_host, db_port, db_name, db_username, db_provider FROM organizations')
    
    for (const org of orgs.rows) {
      logger.info({ orgId: org.id }, 'Processing usage aggregation for tenant')
      
      // In a real scenario, we'd use the tenant's specific credentials
      // For this implementation, we assume we can reach the tenant DB
      const tenantClient = new Client({
        host: org.db_host,
        port: org.db_port,
        database: org.db_name,
        user: org.db_username,
        // ssl: ...
      })

      try {
        await tenantClient.connect()
        
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const startOfDay = new Date(yesterday.setHours(0, 0, 0, 0))
        const endOfDay = new Date(yesterday.setHours(23, 59, 59, 999))
        const dateStr = startOfDay.toISOString().split('T')[0]

        // Agréger par plage de date et metric, en séparant overage
        const res = await tenantClient.query(
          `SELECT metric, 
                  SUM(value) as total,
                  SUM(CASE WHEN is_overage = true THEN value ELSE 0 END) as overage_total
           FROM usage_events 
           WHERE created_at >= $1 AND created_at <= $2
           GROUP BY metric`,
          [startOfDay, endOfDay]
        )

        for (const row of res.rows) {
          const { metric, total, overage_total } = row
          if (parseInt(total) > 0) {
            await tenantClient.query(
              `INSERT INTO usage_daily_summary (metric, total_value, overage_value, date, updated_at) 
               VALUES ($1, $2, $3, $4, NOW())
               ON CONFLICT (metric, date) DO UPDATE 
               SET total_value = $2, overage_value = $3, updated_at = NOW()`,
              [metric, parseInt(total), parseInt(overage_total || '0'), dateStr]
            )
          }
        }

        await tenantClient.end()
      } catch (err) {
        logger.error({ err, orgId: org.id }, 'Failed to aggregate usage for tenant')
      }
    }
  } finally {
    await masterClient.end()
  }
}

aggregateUsage().catch(console.error)
