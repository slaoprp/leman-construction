import { describe, it, expect, vi, beforeEach } from 'vitest'
import { UsageRecorder } from '#core/metering/usage.recorder'
import { UsageRepositoryPort } from '#core/ports/usage.repository.port'
import { QueuePort } from '#core/ports/queue.port'
import { MetricsPort } from '#core/ports/metrics.port'
import { LoggerPort } from '#core/ports/logger.port'

describe('Economic Resilience - Redis Failure', () => {
  let mockRepo: UsageRepositoryPort
  let mockQueue: QueuePort
  let mockMetrics: MetricsPort
  let mockLogger: LoggerPort

  const mockEvent: any = {
    organizationId: 'tenant_fail',
    metric: 'api_request',
    value: 1,
    sourceId: 'src_fail_999'
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockRepo = { record: vi.fn(), getMonthlyUsageTotal: vi.fn(), getMonthlyOverageTotal: vi.fn(), getRawTotalForToday: vi.fn(), getSummaryTotalUntilYesterday: vi.fn(), getSumForDate: vi.fn(), upsertSummary: vi.fn() }
    mockQueue = { push: vi.fn(), pop: vi.fn() }
    mockMetrics = { increment: vi.fn().mockResolvedValue(undefined), getQueueSize: vi.fn(), getAll: vi.fn() }
    mockLogger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  })

  it('should increment metering_dropped_total when both DB and Redis are down', async () => {
    vi.mocked(mockRepo.record).mockRejectedValue(new Error('DB Down'))
    vi.mocked(mockQueue.push).mockRejectedValue(new Error('Redis Down'))
    vi.mocked(mockMetrics.getQueueSize).mockResolvedValue(0)

    const recorder = new UsageRecorder(mockRepo, mockQueue, mockMetrics, mockLogger)
    await recorder.record(mockEvent)

    await vi.waitFor(() => {
      expect(mockMetrics.increment).toHaveBeenCalledWith('metering_dropped_total')
      expect(mockLogger.error).toHaveBeenCalledWith(expect.stringContaining('Redis fallback failed'), expect.anything())
    }, { timeout: 1000 })
  })
})

describe('UsageRecorder fallback timestamp', () => {
  it('stamps the fallback entry with the injected clock, not the wall clock', async () => {
    const repo = { record: vi.fn().mockRejectedValue(new Error('DB Down')) } as any
    const queue = { push: vi.fn().mockResolvedValue(undefined) } as any
    const metrics = { increment: vi.fn().mockResolvedValue(undefined), getQueueSize: vi.fn().mockResolvedValue(0), getAll: vi.fn() } as any
    const logger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } as any
    const fixed = new Date('2026-03-14T09:00:00.000Z')

    const recorder = new UsageRecorder(repo, queue, metrics, logger, () => fixed)
    await recorder.record({ organizationId: 'org', metric: 'api_calls', quantity: 1 } as any)

    await vi.waitFor(() => expect(queue.push).toHaveBeenCalled(), { timeout: 1000 })
    const payload = JSON.parse(queue.push.mock.calls[0][1])
    expect(payload.recordedAt).toBe('2026-03-14T09:00:00.000Z')
  })
})

describe('UsageRecorder → repository', () => {
  it('hands the overage flag over under the name the repository reads', async () => {
    const repo = { record: vi.fn().mockResolvedValue(undefined) } as any
    const recorder = new UsageRecorder(repo, {} as any, {} as any, { info: vi.fn(), error: vi.fn() } as any)

    await recorder.record({ organizationId: 'org', metric: 'api_request', value: 1, is_overage: true, sourceId: 'req-9' })

    expect(repo.record).toHaveBeenCalledWith(
      expect.objectContaining({ metric: 'api_request', value: 1, isOverage: true, sourceId: 'req-9' })
    )
  })
})
