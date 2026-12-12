import { describe, it, expect, vi, beforeEach } from 'vitest'
import { UsageRecorder } from '#core/metering/usage.recorder'
import { UsageRepositoryPort } from '#core/ports/usage.repository.port'
import { QueuePort } from '#core/ports/queue.port'
import { MetricsPort } from '#core/ports/metrics.port'
import { LoggerPort } from '#core/ports/logger.port'

describe('Chaos: DB Flaky Test', () => {
  let mockRepo: UsageRepositoryPort
  let mockQueue: QueuePort
  let mockMetrics: MetricsPort
  let mockLogger: LoggerPort

  const mockEvent: any = {
    organizationId: 'org_chaos',
    metric: 'api_request',
    value: 1,
    sourceId: 'chaos_1'
  }

  beforeEach(() => {
    mockRepo = {
      record: vi.fn(),
      getMonthlyUsageTotal: vi.fn(),
      getMonthlyOverageTotal: vi.fn(),
      getRawTotalForToday: vi.fn(),
      getSummaryTotalUntilYesterday: vi.fn(),
      getSumForDate: vi.fn(),
      upsertSummary: vi.fn()
    }
    mockQueue = { push: vi.fn().mockResolvedValue(undefined), pop: vi.fn() }
    mockMetrics = { increment: vi.fn().mockResolvedValue(undefined), getQueueSize: vi.fn().mockResolvedValue(0), getAll: vi.fn() }
    mockLogger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  })

  it('should survive flaky DB connection', async () => {
    const recorder = new UsageRecorder(mockRepo, mockQueue, mockMetrics, mockLogger)

    // 1. Success
    vi.mocked(mockRepo.record).mockResolvedValueOnce(undefined)
    
    // 2. Fail (Timeout)
    vi.mocked(mockRepo.record).mockRejectedValueOnce(new Error('Connection Timeout'))

    // 3. Success
    vi.mocked(mockRepo.record).mockResolvedValueOnce(undefined)

    // Execute 3 calls
    await recorder.record({ ...mockEvent, sourceId: '1' })
    await recorder.record({ ...mockEvent, sourceId: '2' })
    await recorder.record({ ...mockEvent, sourceId: '3' })

    // Wait for async operations
    await vi.waitFor(() => {
      // Should have tried DB 3 times
      expect(mockRepo.record).toHaveBeenCalledTimes(3)
      
      // Should have fallen back to queue once
      expect(mockQueue.push).toHaveBeenCalledTimes(1)
      
      // Should have logged error once
      expect(mockLogger.error).toHaveBeenCalledTimes(1)
      
      // Should have logged fallback metric once
      expect(mockMetrics.increment).toHaveBeenCalledWith('metering_fallback_total')
    })
  })
})
