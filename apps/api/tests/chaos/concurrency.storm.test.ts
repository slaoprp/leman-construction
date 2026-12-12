import { describe, it, expect, vi, beforeEach } from 'vitest'
import { EnforcementService } from '#core/metering/enforcement.service'
import { UsageReader } from '#core/metering/usage.reader'
import { UsageRepositoryPort } from '#core/ports/usage.repository.port'
import { FixedClock } from '../mocks/fixed.clock'

describe('Chaos: Concurrency Storm', () => {
    let mockReader: UsageReader
    let mockRepo: UsageRepositoryPort
    let clock: FixedClock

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
        clock = new FixedClock('2024-01-15T10:00:00Z')
        mockReader = new UsageReader(mockRepo, clock)
    })

    it('should withstand 100 concurrent reading requests without internal state corruption', async () => {
        const service = new EnforcementService(mockReader)
        
        // Base usage is 900
        vi.mocked(mockRepo.getSummaryTotalUntilYesterday).mockResolvedValue(900)
        // Today is 50
        vi.mocked(mockRepo.getRawTotalForToday).mockResolvedValue(50)

        const config = { mode: 'soft' as const, limit: 1000 }

        const promises = Array.from({ length: 100 }).map(() => 
            service.canConsume('t1', 'api_call', config)
        )

        const results = await Promise.all(promises)

        // All should be allowed
        const allowedCount = results.filter(r => r.isAllowed).length
        expect(allowedCount).toBe(100)
        
        // Ensure no weird side effects or crashes
        expect(mockRepo.getRawTotalForToday).toHaveBeenCalledTimes(100)
    })
})
