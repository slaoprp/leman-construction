import { describe, it, expect, vi } from 'vitest'
import { UsageReader } from '#core/metering/usage.reader'
import { FixedClock } from '../mocks/fixed.clock'

describe('UsageReader Time Boundary', () => {
  it('should verify month rollover logic', async () => {
    // 1. Setup clock at very end of month (e.g., Oct 31st 23:59:59)
    const clock = new FixedClock('2023-10-31T23:59:59Z') 
    
    // 2. Setup repo
    const mockRepo = {
      getSummaryTotalUntilYesterday: vi.fn().mockResolvedValue(100),
      getRawTotalForToday: vi.fn().mockResolvedValue(10),
      getMonthlyUsageTotal: vi.fn(),
      getMonthlyOverageTotal: vi.fn()
    }

    const reader = new UsageReader(mockRepo as any, clock)

    const usage = await reader.getCurrentMonthlyUsage('api_requests')

    // Expect to query for month 10, year 2023
    expect(mockRepo.getSummaryTotalUntilYesterday).toHaveBeenCalledWith('api_requests', 10, 2023)
    expect(usage).toBe(110)
  })

  it('should verify first second of new month', async () => {
    // 1. Setup clock at very start of month (e.g., Nov 1st 00:00:01)
    const clock = new FixedClock('2023-11-01T00:00:01Z')
    
    // 2. Setup repo
    const mockRepo = {
      getSummaryTotalUntilYesterday: vi.fn().mockResolvedValue(0), // No summary for Nov yet
      getRawTotalForToday: vi.fn().mockResolvedValue(5), // 5 calls in first second?
      getMonthlyUsageTotal: vi.fn(),
      getMonthlyOverageTotal: vi.fn()
    }

    const reader = new UsageReader(mockRepo as any, clock)

    const usage = await reader.getCurrentMonthlyUsage('api_requests')

    // Expect to query for month 11, year 2023
    expect(mockRepo.getSummaryTotalUntilYesterday).toHaveBeenCalledWith('api_requests', 11, 2023)
    expect(usage).toBe(5)
  })
})
