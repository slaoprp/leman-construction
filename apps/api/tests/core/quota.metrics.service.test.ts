import { describe, it, expect, vi } from 'vitest'
import { QuotaMetricsService } from '#core/observability/quota.metrics.service'

describe('QuotaMetricsService', () => {
    it('should increment quota denied counter', () => {
        const metricsMock = {
            incrementCounter: vi.fn(),
            observeHistogram: vi.fn(),
            setGauge: vi.fn(),
        }
        const service = new QuotaMetricsService(metricsMock)

        service.quotaDenied('t1', 'metric1', 1)

        expect(metricsMock.incrementCounter).toHaveBeenCalledWith('quota_denied_total', {
            tenant: 't1',
            metric: 'metric1'
        }, 1)
    })

    it('should increment quota overage counter', () => {
        const metricsMock = {
            incrementCounter: vi.fn(),
            observeHistogram: vi.fn(),
            setGauge: vi.fn(),
        }
        const service = new QuotaMetricsService(metricsMock)

        service.quotaOverage('t1', 'metric1', 5)

        expect(metricsMock.incrementCounter).toHaveBeenCalledWith('quota_overage_total', {
            tenant: 't1',
            metric: 'metric1'
        }, 5)
    })

    it('should set quota remaining gauge', () => {
        const metricsMock = {
            incrementCounter: vi.fn(),
            observeHistogram: vi.fn(),
            setGauge: vi.fn(),
        }
        const service = new QuotaMetricsService(metricsMock)

        service.quotaRemaining('t1', 'metric1', 100)

        expect(metricsMock.setGauge).toHaveBeenCalledWith('quota_remaining', 100, {
            tenant: 't1',
            metric: 'metric1'
        })
    })

    it('should observe reservation latency', () => {
        const metricsMock = {
            incrementCounter: vi.fn(),
            observeHistogram: vi.fn(),
            setGauge: vi.fn(),
        }
        const service = new QuotaMetricsService(metricsMock)

        service.reservationLatency(50, 'metric1')

        expect(metricsMock.observeHistogram).toHaveBeenCalledWith('quota_reservation_latency_ms', 50, {
            metric: 'metric1'
        })
    })
})
