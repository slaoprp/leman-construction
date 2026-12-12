import { describe, it, expect, vi } from 'vitest'
import { UsageAggregator } from '#core/metering/usage.aggregator'

describe('UsageAggregator', () => {
  it('should aggregate usage and upsert summary', async () => {
    const mockRepo = {
      getSumForDate: vi.fn().mockResolvedValue(100),
      upsertSummary: vi.fn().mockResolvedValue(true)
    }
    const mockLogger = {
      info: vi.fn(),
      error: vi.fn()
    }

    const aggregator = new UsageAggregator(mockRepo as any, mockLogger as any)

    await aggregator.aggregate('api_requests', '2023-10-27')

    expect(mockRepo.getSumForDate).toHaveBeenCalledWith('api_requests', '2023-10-27')
    expect(mockRepo.upsertSummary).toHaveBeenCalledWith('api_requests', '2023-10-27', 100)
    expect(mockLogger.info).toHaveBeenCalled()
  })

  it('should not upsert if total is 0', async () => {
    const mockRepo = {
      getSumForDate: vi.fn().mockResolvedValue(0),
      upsertSummary: vi.fn()
    }
    const mockLogger = {
      info: vi.fn(),
      error: vi.fn()
    }

    const aggregator = new UsageAggregator(mockRepo as any, mockLogger as any)

    await aggregator.aggregate('api_requests', '2023-10-27')

    expect(mockRepo.upsertSummary).not.toHaveBeenCalled()
  })

  it('should handle aggregation errors', async () => {
    const error = new Error('DB Error')
    const mockRepo = {
      getSumForDate: vi.fn().mockRejectedValue(error),
      upsertSummary: vi.fn()
    }
    const mockLogger = {
      info: vi.fn(),
      error: vi.fn()
    }

    const aggregator = new UsageAggregator(mockRepo as any, mockLogger as any)

    await aggregator.aggregate('api_requests', '2023-10-27')

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('Aggregation failed'),
      expect.objectContaining({ err: error })
    )
  })
})
