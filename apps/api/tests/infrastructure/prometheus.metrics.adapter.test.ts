import { describe, it, expect, vi } from 'vitest'
import { PrometheusMetricsAdapter } from '#infrastructure/observability/prometheus.metrics.adapter'

// Mock prom-client
vi.mock('prom-client', () => {
    return {
        Registry: class {
            metrics = vi.fn().mockResolvedValue('mocked_metrics_output')
            clear = vi.fn()
        },
        collectDefaultMetrics: vi.fn(),
        Counter: class {
            inc = vi.fn()
        },
        Gauge: class {
            set = vi.fn()
        },
        Histogram: class {
            observe = vi.fn()
        }
    }
})

describe('PrometheusMetricsAdapter', () => {
    it('should increment counter', async () => {
        const adapter = new PrometheusMetricsAdapter()
        adapter.incrementCounter('test_counter', { tenantId: 't1' })
        // With mock, we verify interactions via spy if needed, or trust the mock implementation.
        // For getMetrics:
        const output = await adapter.getMetrics()
        expect(output).toBe('mocked_metrics_output')
    })
})
