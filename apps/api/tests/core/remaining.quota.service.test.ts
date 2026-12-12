import { describe, it, expect, vi } from 'vitest'
import { RemainingQuotaService } from '#core/metering/remaining.quota.service'

describe('RemainingQuotaService', () => {

  it('should return remaining in soft mode', async () => {

    const strictMock = { consume: vi.fn() }
    const readerMock = { getCurrentMonthlyUsage: vi.fn().mockResolvedValue(5) }
    const policyMock = {
      evaluate: vi.fn().mockReturnValue({ remaining: 5 })
    }

    const service = new RemainingQuotaService(
      strictMock as any,
      readerMock as any,
      policyMock as any
    )

    const result = await service.getRemaining({
      tenantId: 't1',
      metric: 'pdf',
      limit: 10,
      mode: 'soft'
    })

    expect(result.remaining).toBe(5)
  })

})
