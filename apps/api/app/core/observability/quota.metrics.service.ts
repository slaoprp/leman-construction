import { MetricsPort } from './metrics.port.js'

export class QuotaMetricsService {
  constructor(private metrics: MetricsPort) {}

  quotaDenied(tenantId: string, metric: string, amount: number) {
    this.metrics.incrementCounter('quota_denied_total', {
      tenant: tenantId,
      metric
    }, amount)
  }

  quotaOverage(tenantId: string, metric: string, amount: number) {
    this.metrics.incrementCounter('quota_overage_total', {
      tenant: tenantId,
      metric
    }, amount)
  }

  quotaRemaining(tenantId: string, metric: string, remaining: number) {
    this.metrics.setGauge('quota_remaining', remaining, {
      tenant: tenantId,
      metric
    })
  }

  reservationLatency(durationMs: number, metric: string) {
    this.metrics.observeHistogram('quota_reservation_latency_ms', durationMs, {
      metric
    })
  }
}
