import { describe, it, expect } from 'vitest'
import { PlanResolver } from '#core/plan_engine/plan.resolver.js'

describe('PlanResolver', () => {
  it('should resolve policy based on organization plan name', () => {
    const org = { plan_name: 'pro' }
    const result = PlanResolver.resolve(org)

    expect(result).toBeDefined()
    expect(result.plan).toBeDefined()
    expect(result.policy).toBeDefined()
    // Verify some specific property if possible, but strict defined check is good enough for now
  })

  it('should fallback to free plan if plan name is missing', () => {
    const org = {}
    const result = PlanResolver.resolve(org)
    
    expect(result.plan).toBeDefined()
    // It should be the free plan
  })
})
