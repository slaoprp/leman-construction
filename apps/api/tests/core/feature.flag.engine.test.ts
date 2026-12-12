import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FeatureFlagEngine } from '#core/feature-flags/feature.flag.engine'

describe('FeatureFlagEngine', () => {

  const strategyRepoMock = {
    getStrategy: vi.fn()
  }

  const engine = new FeatureFlagEngine(strategyRepoMock)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return default enabled value if no override found', async () => {
    // advanced_pdf defaults to false
    strategyRepoMock.getStrategy.mockResolvedValue(null)

    const result = await engine.isEnabled('advanced_pdf', { tenantId: 't1' })
    expect(result).toBe(false)
  })

  it('should return false for unknown feature', async () => {
    strategyRepoMock.getStrategy.mockResolvedValue(null) // Or whatever, but registry lookup first

    const result = await engine.isEnabled('unknown_feature', { tenantId: 't1' })
    expect(result).toBe(false)
    expect(strategyRepoMock.getStrategy).not.toHaveBeenCalled() // Optimization check: should return early if feature not in registry?
    // Wait, implementation:
    // const definition = FeatureRegistry[feature]
    // if (!definition) return false
    // So yes.
  })

  it('should use override strategy if found', async () => {
    strategyRepoMock.getStrategy.mockResolvedValue({
      type: 'global',
      isEnabled: true
    })

    const result = await engine.isEnabled('advanced_pdf', { tenantId: 't1' })
    expect(result).toBe(true)
  })

  it('should use override percentage strategy', async () => {
    // 100% rollout
    strategyRepoMock.getStrategy.mockResolvedValue({
      type: 'percentage',
      percentage: 100
    })

    const result = await engine.isEnabled('advanced_pdf', { tenantId: 't1' })
    expect(result).toBe(true)
  })

})
