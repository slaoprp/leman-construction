import { MetricsPort } from './metrics.port.js'

export class NullMetricsAdapter implements MetricsPort {
    incrementCounter() { }
    observeHistogram() { }
    setGauge() { }
}
