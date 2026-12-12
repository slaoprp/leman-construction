import { describe, it, expect, vi } from 'vitest'
import { StrictQuotaService } from '#core/metering/strict.quota.service'

describe('StrictQuotaService', () => {
  it('should allow consumption under limit', async () => {
    const reservationMock = {
      reserve: vi.fn().mockResolvedValue({
        isAllowed: true,
        remaining: 5
      })
    }

    const service = new StrictQuotaService(
      reservationMock as any
    )

    const result = await service.consume({
      tenantId: 't1',
      metric: 'pdf',
      amount: 1,
      limit: 10
    })

    expect(result.isAllowed).toBe(true)
    expect(result.remaining).toBe(5)
    expect(reservationMock.reserve).toHaveBeenCalledTimes(1)
    expect(reservationMock.reserve).toHaveBeenCalledWith({
      tenantId: 't1',
      metric: 'pdf',
      amount: 1,
      limit: 10
    })
  })

  it('should deny when over limit', async () => {
    const reservationMock = {
      reserve: vi.fn().mockResolvedValue({
        isAllowed: false,
        remaining: 0
      })
    }

    const service = new StrictQuotaService(
      reservationMock as any
    )

    const result = await service.consume({
      tenantId: 't1',
      metric: 'pdf',
      amount: 5,
      limit: 5
    })

    expect(result.isAllowed).toBe(false)
    expect(result.remaining).toBe(0)
  })

  it('should allow unlimited quota (limit null)', async () => {
    const reservationMock = {
      reserve: vi.fn()
    }

    const service = new StrictQuotaService(
      reservationMock as any
    )

    const result = await service.consume({
      tenantId: 't1',
      metric: 'pdf',
      amount: 1,
      limit: null
    })

    expect(result.isAllowed).toBe(true)
    expect(result.remaining).toBe(Infinity)
    expect(reservationMock.reserve).not.toHaveBeenCalled()
  })
})
