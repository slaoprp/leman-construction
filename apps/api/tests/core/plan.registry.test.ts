import { describe, it, expect } from 'vitest'
import { getPlan } from '#core/plan_engine/plan.registry.js'
import { FreePlan } from '#plans/free.plan.js'

describe('PlanRegistry', () => {
  it('should return a registered plan', () => {
    const plan = getPlan('free')
    expect(plan).toBeDefined()
    expect(plan).toEqual(FreePlan)
  })

  it('should fallback to free plan for unknown plan', () => {
    const plan = getPlan('unknown_plan_xyz')
    expect(plan).toBeDefined()
    expect(plan).toEqual(FreePlan)
  })
})
