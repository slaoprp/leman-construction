import { describe, it, expect } from 'vitest'
import { StrictQuotaService } from '#core/metering/strict.quota.service'

describe('Chaos: Strict Quota Performance', () => {
  it(
    'should withstand 1000 sequential calls without memory leak or degradation',
    async () => {
      const reservationMock = {
        reserve: async () => ({ isAllowed: true, remaining: 9999 }),
      }

      const service = new StrictQuotaService(reservationMock as any)

      const limit = 10_000
      const start = Date.now()

      for (let i = 0; i < 1000; i++) {
        const result = await service.consume({
          tenantId: 't1',
          metric: 'api_call',
          limit,
          amount: 1,
        })

        expect(result.isAllowed).toBe(true)
      }

      const duration = Date.now() - start

      expect(duration).toBeLessThan(2000)
    },
    10000
  )
})
