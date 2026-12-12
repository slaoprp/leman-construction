import { UsageEvent } from './usage.types.js'
import { UsageRepositoryPort } from '../ports/usage.repository.port.js'
import { QueuePort } from '../ports/queue.port.js'
import { MetricsPort } from '../ports/metrics.port.js'
import { LoggerPort } from '../ports/logger.port.js'

export class UsageRecorder {
  private MAX_QUEUE_SIZE = 10000
  private FALLBACK_QUEUE = 'metering:fallback'

  constructor(
    private repo: UsageRepositoryPort,
    private queue: QueuePort,
    private metrics: MetricsPort,
    private logger: LoggerPort,
    /* Le domaine ne lit pas l'heure : on la lui donne (`audit:clock`). */
    private readonly now: () => Date = () => new Date()
  ) {}

  public async record(event: UsageEvent): Promise<void> {
    // Non-blocking record
    /* Le domaine écrit `is_overage`, le dépôt lit `isOverage` : la forme est
       traduite ici, explicitement. Passé tel quel, l'événement compilait (une
       propriété en trop passe le typage structurel) et aucun dépassement
       n'était jamais enregistré. */
    this.repo
      .record({
        metric: event.metric,
        value: event.value,
        isOverage: event.is_overage ?? false,
        sourceId: event.sourceId,
        timestamp: event.timestamp,
        organizationId: event.organizationId,
      })
      .catch(async (err) => {
      try {
        this.logger.error('[UsageRecorder] DB failure, attempting Redis fallback', { 
          err, 
          metric: event.metric 
        })
        await this.handleFallback(event)
      } catch (fallbackErr) {
        // Ultimate safety
        this.logger.error('[UsageRecorder] Fatal failure in record fallback', { err: fallbackErr })
      }
    })
  }

  private async handleFallback(event: UsageEvent): Promise<void> {
    try {
      const queueSize = await this.metrics.getQueueSize(this.FALLBACK_QUEUE)
      
      if (queueSize >= this.MAX_QUEUE_SIZE) {
        this.logger.error('[UsageRecorder] CRITICAL: Fallback queue full. Data loss occurring.', { 
          metric: event.metric 
        })
        await this.metrics.increment('metering_dropped_total').catch(() => {})
        return
      }

      await this.queue.push(this.FALLBACK_QUEUE, JSON.stringify({
        event,
        recordedAt: this.now().toISOString()
      }))

      await this.metrics.increment('metering_fallback_total').catch(() => {})
      this.logger.info('[UsageRecorder] Event pushed to fallback queue', { metric: event.metric })
    } catch (fallbackErr) {
      this.logger.error('[UsageRecorder] CRITICAL: Redis fallback failed', { err: fallbackErr })
      await this.metrics.increment('metering_dropped_total').catch(() => {
        // Double failure - nowhere left to log but console if logger failed too
      })
    }
  }
}
