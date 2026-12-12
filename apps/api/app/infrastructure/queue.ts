import { Queue } from 'bullmq'
import { QueueName } from '@saas-blueprint/shared'

import { opsPolicy } from '#config/ops.policy.js'
import { logger } from './logger.js'
import { EnforcementService } from '../core/metering/enforcement.service.js'

/* Le client vit dans `redis_client.ts` ; ré-exporté ici pour les appelants existants. */
export { redisClient } from './redis_client.js'
import { redisClient } from './redis_client.js'

export class QueueService {
  private static queues: Map<string, Queue> = new Map()

  public static getQueue(name: QueueName): Queue {
    if (this.queues.has(name)) {
      return this.queues.get(name)!
    }

    const queue = new Queue(name, {
      connection: redisClient,
    })

    this.queues.set(name, queue)
    return queue
  }

  public static async dispatch(name: QueueName, data: any, policy = opsPolicy) {
    const { organizationId } = data
    
    // 1. Job Flood Protection
    const activeJobsKey = `tenant:${organizationId}:active_jobs`
    const activeCount = await redisClient.get(activeJobsKey)
    
    if (activeCount && parseInt(activeCount) >= policy.rateLimit.perTenant.maxActiveJobs) {
      logger.warn({ organizationId, activeCount }, 'Job flood protection triggered')
      throw new Error('TOO_MANY_JOBS')
    }

    // 2. Increment active jobs
    await redisClient.incr(activeJobsKey)

    const queue = this.getQueue(name)
    logger.info({ organizationId, jobType: name }, 'Dispatching job')

    // Economic Layer: Enforcement only (pre-dispatch check)
    if (data.tenant_db) {
       /* Chargé à l'envoi, pas au module : `usage_composition` tire Lucid, qui
          exige une application démarrée — l'importer en tête cassait tout
          appelant de `redisClient` hors d'Adonis (les suites Redis). */
       const { usageReaderFor } = await import('./usage_composition.js')
       const usageReader = usageReaderFor(data.tenant_db)
       const enforcement = new EnforcementService(usageReader)
       
       const config = {
         mode: 'soft' as const,
         limit: (policy as any).metering?.job_executed?.included ?? null
       }
       const { overage } = await enforcement.canConsume(organizationId, 'job_executed', config)
       
       if (overage) {
         logger.info({ organizationId, jobType: name }, '[Enforcement] Job execution marked as overage')
       }
       
       // Pass overage status to the worker for accurate recording on completion
       data._metering = { overage }
    }
    
    return queue.add(name, data)
  }
}
