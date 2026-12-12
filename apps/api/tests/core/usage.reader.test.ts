import { describe, it, expect, vi, beforeEach } from 'vitest'
import { UsageReader } from '#core/metering/usage.reader'
import { UsageRepositoryPort } from '#core/ports/usage.repository.port'
import { FixedClock } from '../mocks/fixed.clock'

describe('UsageReader', () => {
  let mockRepo: UsageRepositoryPort
  let fixedClock: FixedClock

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
    fixedClock = new FixedClock('2023-10-27T10:00:00Z')
  })

  it('should calculate current monthly usage by summing past summaries and today events', async () => {
    const reader = new UsageReader(mockRepo, fixedClock)

    vi.mocked(mockRepo.getSummaryTotalUntilYesterday).mockResolvedValue(150)
    vi.mocked(mockRepo.getRawTotalForToday).mockResolvedValue(25)

    const total = await reader.getCurrentMonthlyUsage('api_request')

    expect(total).toBe(175)
    expect(mockRepo.getSummaryTotalUntilYesterday).toHaveBeenCalled()
    expect(mockRepo.getRawTotalForToday).toHaveBeenCalled()
  })

  it('should return 0 when no data is found', async () => {
    const reader = new UsageReader(mockRepo, fixedClock)

    vi.mocked(mockRepo.getSummaryTotalUntilYesterday).mockResolvedValue(0)
    vi.mocked(mockRepo.getRawTotalForToday).mockResolvedValue(0)

    const total = await reader.getCurrentMonthlyUsage('pdf_generated')

    expect(total).toBe(0)
  })
})
