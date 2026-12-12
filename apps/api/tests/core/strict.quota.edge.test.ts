import { describe, it, expect } from 'vitest'
import { StrictQuotaService } from '#core/metering/strict.quota.service'

describe('StrictQuotaService Edge Cases', () => {

  it('should allow unlimited when limit is null', async () => {
    const service = new StrictQuotaService({
      reserve: async () => ({ isAllowed: true, remaining: Infinity })
    } as any)

    const result = await service.consume({
      tenantId: 't1',
      metric: 'm',
      amount: 1,
      limit: null
    })

    expect(result.isAllowed).toBe(true)
  })

  it('should allow unlimited when limit < 0', async () => {
    const service = new StrictQuotaService({
      reserve: async () => ({ isAllowed: true, remaining: Infinity })
    } as any)

    const result = await service.consume({
      tenantId: 't1',
      metric: 'm',
      amount: 1,
      limit: -1
    })

    expect(result.isAllowed).toBe(true)
  })

})
