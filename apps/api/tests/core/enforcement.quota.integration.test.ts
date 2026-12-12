import { describe, it, expect } from 'vitest'
import { EnforcementService } from '#core/metering/enforcement.service'

describe('Enforcement + QuotaPolicy integration', () => {

  it('should deny when hard limit exceeded', async () => {
    const mockReader = {
      getCurrentMonthlyUsage: async () => 150,
    }

    const service = new EnforcementService(mockReader as any)

    const result = await service.canConsume('t1', 'pdf', {
      mode: 'hard',
      limit: 100,
    })

    expect(result.isAllowed).toBe(false)
  })

})
