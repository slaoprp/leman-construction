export interface MetricsPort {
  incrementCounter(name: string, labels?: Record<string, string>, value?: number): void
  observeHistogram(name: string, value: number, labels?: Record<string, string>): void
  setGauge(name: string, value: number, labels?: Record<string, string>): void
  getMetrics?(): Promise<string> // Optional because not all implementations (e.g. null adapter) need it strictly, but for Prometheus it's key. Or make it standard.
}
