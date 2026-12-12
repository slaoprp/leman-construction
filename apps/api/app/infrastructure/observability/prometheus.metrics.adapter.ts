import { Registry, Counter, Gauge, Histogram, collectDefaultMetrics } from 'prom-client'
import { MetricsPort } from '#core/observability/metrics.port.js'

export class PrometheusMetricsAdapter implements MetricsPort {
  private registry: Registry

  private counters: Map<string, Counter<string>> = new Map()
  private gauges: Map<string, Gauge<string>> = new Map()
  private histograms: Map<string, Histogram<string>> = new Map()

  constructor() {
    this.registry = new Registry()

    collectDefaultMetrics({
      register: this.registry,
      prefix: 'saas_',
    })
  }

  incrementCounter(name: string, labels: Record<string, string> = {}, value = 1) {
    if (!this.counters.has(name)) {
      this.counters.set(
        name,
        new Counter({
          name,
          help: `${name} counter`,
          labelNames: Object.keys(labels),
          registers: [this.registry],
        })
      )
    }

    this.counters.get(name)!.inc(labels, value)
  }

  setGauge(name: string, value: number, labels: Record<string, string> = {}) {
    if (!this.gauges.has(name)) {
      this.gauges.set(
        name,
        new Gauge({
          name,
          help: `${name} gauge`,
          labelNames: Object.keys(labels),
          registers: [this.registry],
        })
      )
    }

    this.gauges.get(name)!.set(labels, value)
  }

  observeHistogram(
    name: string,
    value: number,
    labels: Record<string, string> = {},
  ) {
    if (!this.histograms.has(name)) {
      this.histograms.set(
        name,
        new Histogram({
          name,
          help: `${name} histogram`,
          labelNames: Object.keys(labels),
          buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1],
          registers: [this.registry],
        })
      )
    }

    this.histograms.get(name)!.observe(labels, value)
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics()
  }
}
