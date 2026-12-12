import { describe, it, expect } from 'vitest'
import { MetricsPort } from '#core/observability/metrics.port'

describe('MetricsPort contract', () => {
    it('should define required methods', () => {
        const metrics: MetricsPort = {
            incrementCounter: () => { },
            observeHistogram: () => { },
            setGauge: () => { },
            getMetrics: async () => 'metrics'
        }

        expect(typeof metrics.incrementCounter).toBe('function')
        expect(typeof metrics.observeHistogram).toBe('function')
        expect(typeof metrics.setGauge).toBe('function')
        expect(typeof metrics.getMetrics).toBe('function')
    })
})
