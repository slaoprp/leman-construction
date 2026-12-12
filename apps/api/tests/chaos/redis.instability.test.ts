import { describe, it, expect, vi, beforeEach } from 'vitest'
import { UsageRecorder } from '#core/metering/usage.recorder'
import { UsageRepositoryPort } from '#core/ports/usage.repository.port'
import { QueuePort } from '#core/ports/queue.port'
import { MetricsPort } from '#core/ports/metrics.port'
import { LoggerPort } from '#core/ports/logger.port'

describe('Chaos: Redis Instability Test', () => {
  let mockRepo: UsageRepositoryPort
  let mockQueue: QueuePort
  let mockMetrics: MetricsPort
  let mockLogger: LoggerPort

  const mockEvent: any = {
    organizationId: 'org_chaos_redis',
    metric: 'api_request',
    value: 1,
    sourceId: 'chaos_redis_1'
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
    mockQueue = { push: vi.fn(), pop: vi.fn() }
    mockMetrics = { increment: vi.fn().mockResolvedValue(undefined), getQueueSize: vi.fn(), getAll: vi.fn() }
    mockLogger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  })

  it('should handle Redis push failure gracefully', async () => {
    const recorder = new UsageRecorder(mockRepo, mockQueue, mockMetrics, mockLogger)

    // DB Fails
    vi.mocked(mockRepo.record).mockRejectedValue(new Error('DB Gone'))
    vi.mocked(mockMetrics.getQueueSize).mockResolvedValue(0)

    // Redis Push Fails
    vi.mocked(mockQueue.push).mockRejectedValue(new Error('Redis Timeout'))

    await recorder.record(mockEvent)

    await vi.waitFor(() => {
      // Should have tried logic
      expect(mockRepo.record).toHaveBeenCalled()
      expect(mockQueue.push).toHaveBeenCalled()
      
      // Should metric drop
      expect(mockMetrics.increment).toHaveBeenCalledWith('metering_dropped_total')
      
      // Should log critical error
      expect(mockLogger.error).toHaveBeenCalledWith(expect.stringContaining('Redis fallback failed'), expect.anything())
    })
  })
})
