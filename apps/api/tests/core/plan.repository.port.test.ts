import { describe, it, expect } from 'vitest'
import { PlanRepositoryPort } from '#core/plan_engine/plan.repository.port'
import { PlanDefinition } from '#core/plan_engine/plan.types'

describe('PlanRepositoryPort (contract)', () => {
  it('should define getTenantPlan signature', async () => {
    // Contract test simulating an adapter implementing the interface
    const mock: PlanRepositoryPort = {
      async getPlan(planId: string): Promise<PlanDefinition | null> {
         return { name: planId }
      },
      async getTenantPlan(tenantId: string): Promise<PlanDefinition | null> {
         return { name: 'free' } // simulate found plan
      }
    }

    const result = await mock.getTenantPlan('tenant_1')

    expect(result).not.toBeNull()
    expect(result?.name).toBe('free')
  })
})
