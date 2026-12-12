import { describe, it, expect, vi } from 'vitest'
import MetricsController from '#controllers/metrics_controller'
import { metricsAdapter } from '../../start/observability'

// Mock the imported singleton
vi.mock('../../start/observability', () => {
    return {
        metricsAdapter: {
            getMetrics: vi.fn().mockResolvedValue('mocked_metrics_output')
        }
    }
})

describe('MetricsController', () => {
    it('should return metrics with correct header', async () => {
        const controller = new MetricsController()
        const responseMock = {
            header: vi.fn(),
            send: vi.fn()
        }

        await controller.index({ response: responseMock })

        expect(metricsAdapter.getMetrics).toHaveBeenCalled()
        expect(responseMock.header).toHaveBeenCalledWith('Content-Type', 'text/plain')
        expect(responseMock.send).toHaveBeenCalledWith('mocked_metrics_output')
    })
})
