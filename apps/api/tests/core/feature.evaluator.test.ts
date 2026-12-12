import { describe, it, expect } from 'vitest'
import { FeatureEvaluator } from '#core/feature-flags/feature.evaluator'

describe('FeatureEvaluator', () => {

  it('should evaluate global strategy', () => {
    expect(FeatureEvaluator.isEnabledFor(
      { type: 'global', isEnabled: true },
      { tenantId: 't1' }
    )).toBe(true)

    expect(FeatureEvaluator.isEnabledFor(
      { type: 'global', isEnabled: false },
      { tenantId: 't1' }
    )).toBe(false)
  })

  it('should evaluate tenant strategy', () => {
    const strategy = { type: 'tenant', tenantIds: ['t1', 't2'] } as const

    expect(FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't1' })).toBe(true)
    expect(FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't3' })).toBe(false)
  })

  it('should evaluate plan strategy', () => {
    const strategy = { type: 'plan', plans: ['pro', 'enterprise'] } as const

    expect(FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't1', planId: 'pro' })).toBe(true)
    expect(FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't1', planId: 'basic' })).toBe(false)
    expect(FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't1' })).toBe(false) // No planId provided
  })

  it('should evaluate percentage strategy deterministically', () => {
    const strategy = { type: 'percentage', percentage: 50 } as const

    // These tenants should always yield the SAME result for the same strategy
    // t1 -> sha256 -> ... -> bucket
    
    const result1 = FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't1' })
    const result2 = FeatureEvaluator.isEnabledFor(strategy, { tenantId: 't1' })
    
    expect(result1).toBe(result2)

    // Test bounds
    expect(FeatureEvaluator.isEnabledFor(
      { type: 'percentage', percentage: 0 },
      { tenantId: 't1' }
    )).toBe(false)

    expect(FeatureEvaluator.isEnabledFor(
      { type: 'percentage', percentage: 100 },
      { tenantId: 't1' }
    )).toBe(true)
  })

})
