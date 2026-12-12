import { describe, it, expect } from 'vitest'
import { NullMetricsAdapter } from '#core/observability/null.metrics.adapter'

describe('NullMetricsAdapter', () => {
    it('should not throw when methods are called', () => {
        const adapter = new NullMetricsAdapter()

        expect(() => adapter.incrementCounter('metric')).not.toThrow()
        expect(() => adapter.observeHistogram('metric', 10)).not.toThrow()
        expect(() => adapter.setGauge('metric', 1)).not.toThrow()
    })
})
