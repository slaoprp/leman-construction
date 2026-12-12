import { HttpContext } from '@adonisjs/core/http'
import { RedisMetricsAdapter } from '../infrastructure/adapters/redis_metrics_adapter.js'

/*
 * Lisait `MeteringMetrics` depuis `core/metering/metering.metrics.js`, un
 * module qui n'existe pas : la route `/economics/metrics` ne pouvait pas
 * charger. Les compteurs vivent derrière `MetricsPort` ; la file de repli est
 * celle qu'écrit `UsageRecorder`.
 */
const FALLBACK_QUEUE = 'metering:fallback'

export default class MeteringController {
  constructor(private counters = new RedisMetricsAdapter()) {}

  public async metrics({ response }: HttpContext) {
    const counts = await this.counters.getAll('')
    const queueSize = await this.counters.getQueueSize(FALLBACK_QUEUE)

    return response.ok({
      status: 'ok',
      metrics: {
        ...counts,
        metering_fallback_queue_size: queueSize,
      },
      timestamp: new Date().toISOString(),
    })
  }
}
