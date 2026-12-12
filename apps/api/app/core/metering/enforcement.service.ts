import { UsageReader } from './usage.reader.js'
import { QuotaMode, QuotaEvaluationResult, QuotaPolicy } from './quota.policy.js'
import { StrictQuotaService } from './strict.quota.service.js'
import { QuotaMetricsService } from '../observability/quota.metrics.service.js'

export interface QuotaConfig {
  mode: QuotaMode
  limit: number | null
}

import { NullMetricsAdapter } from '../observability/null.metrics.adapter.js'
import { NullTracingAdapter } from '../observability/null.tracing.adapter.js'
import { TracingPort } from '../observability/tracing.port.js'

export class EnforcementService {
  constructor(
    private usageReader: UsageReader,
    private strictQuota?: StrictQuotaService,
    private metrics: QuotaMetricsService = new QuotaMetricsService(new NullMetricsAdapter()),
    private tracing: TracingPort = new NullTracingAdapter()
  ) {}

  /**
   * Checks if a tenant can consume a given value of a metric.
   * Decides between soft policy (UsageReader) and strict reservation (StrictQuotaService).
   */
  public async canConsume(
    tenantId: string,
    metric: string,
    config: QuotaConfig
  ): Promise<QuotaEvaluationResult> {
    
    // Start Tracing
    const span = this.tracing.startSpan('quota.consume', {
      tenant_id: tenantId,
      metric,
      mode: config.mode,
      limit: config.limit
    })

    try {
      // Default amount to consume for enforcement checks
      const amount = 1
      const start = Date.now()

      // 1. Strict Mode: Use atomic reservation if service is provided
      if (config.mode === 'hard' && this.strictQuota) {
        const result = await this.strictQuota.consume({
          tenantId,
          metric,
          amount, 
          limit: config.limit
        })

        this.metrics.reservationLatency(Date.now() - start, metric)
        
        if (!result.isAllowed) {
          this.metrics.quotaDenied(tenantId, metric, amount)
        }

        this.metrics.quotaRemaining(tenantId, metric, result.remaining)

        span.setAttribute('allowed', result.isAllowed)
        span.setAttribute('remaining', result.remaining)
        span.setAttribute('overage', result.isAllowed ? 0 : amount)
        span.end()

        return {
          isAllowed: result.isAllowed,
          remaining: result.remaining,
          overage: result.isAllowed ? 0 : amount // Simple overage estimation for strict mode
        }
      }

      // 2. Soft Mode (or Hard fallback if no strict service): Use point-in-time check
      const current = await this.usageReader.getCurrentMonthlyUsage(metric)
      const policy = new QuotaPolicy()
      
      const result = policy.evaluate({
        current,
        amount,
        limit: config.limit,
        mode: config.mode
      })

      if (result.overage > 0) {
          this.metrics.quotaOverage(tenantId, metric, result.overage)
      }

      if (!result.isAllowed) {
          this.metrics.quotaDenied(tenantId, metric, amount)
      }

      this.metrics.quotaRemaining(tenantId, metric, result.remaining)

      span.setAttribute('allowed', result.isAllowed)
      span.setAttribute('remaining', result.remaining)
      span.setAttribute('overage', result.overage)
      span.end()

      return result
    } catch (error: any) {
      span.recordException(error)
      span.end()
      throw error
    }
  }
}
