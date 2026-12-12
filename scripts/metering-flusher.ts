import { Client } from 'pg'
import { Redis } from 'ioredis'
import { logger } from '../apps/api/app/infrastructure/logger.js'

async function flushMeteringFallback() {
  const MASTER_DB_URL = process.env.DATABASE_URL
  const REDIS_URL = process.env.REDIS_URL

  if (!MASTER_DB_URL || !REDIS_URL) {
    throw new Error('DATABASE_URL and REDIS_URL are required')
  }

  const redis = new Redis(REDIS_URL)
  const masterClient = new Client({ connectionString: MASTER_DB_URL })
  await masterClient.connect()

  const FALLBACK_KEY = 'metering:fallback'

  try {
    while (true) {
      // Pop from right (RPOP)
      const data = await redis.rpop(FALLBACK_KEY)
      if (!data) {
        logger.info('[MeteringFlusher] Fallback queue is empty')
        break
      }

      const { event, recordedAt } = JSON.parse(data)
      const { organizationId, metric, value, is_overage, sourceId } = event

      // 1. Find tenant connection details
      const orgRes = await masterClient.query(
        'SELECT db_host, db_port, db_name, db_username FROM organizations WHERE id = $1',
        [organizationId]
      )

      if (orgRes.rowCount === 0) {
        logger.error({ organizationId }, '[MeteringFlusher] Organization not found, dropping event')
        continue
      }

      const org = orgRes.rows[0]
      const tenantClient = new Client({
        host: org.db_host,
        port: org.db_port,
        database: org.db_name,
        user: org.db_username,
      })

      try {
        await tenantClient.connect()
        await tenantClient.query(
          `INSERT INTO usage_events (metric, value, is_overage, source_id, created_at) 
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (metric, source_id) DO NOTHING`,
          [metric, value, is_overage || false, sourceId || null, recordedAt || new Date()]
        )
        await tenantClient.end()
        logger.info({ organizationId, metric }, '[MeteringFlusher] Successfully flushed event')
      } catch (err) {
        logger.error({ err, organizationId }, '[MeteringFlusher] Tenant DB still unavailable, pushing back')
        // Push back to the end of the queue (LPUSH)
        await redis.lpush(FALLBACK_KEY, data)
        // Wait before next attempt (backoff logic implicit by script exit or sleep)
        break 
      }
    }
  } finally {
    await masterClient.end()
    await redis.quit()
  }
}

flushMeteringFallback().catch(console.error)
