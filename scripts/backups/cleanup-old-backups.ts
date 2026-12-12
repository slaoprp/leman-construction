import { opsPolicy } from '../../apps/api/config/ops.policy.js'
import { logger } from '../../apps/api/app/infrastructure/logger.js'

async function cleanupBackups() {
  const retention = opsPolicy.backup.retentionDays
  logger.info({ retention }, '🧹 Starting Backup Cleanup...')

  // CONCEPTUAL: List S3 objects, check timestamps, delete if > retention
  logger.info('✅ Cleanup finished')
}

cleanupBackups().catch(console.error)
