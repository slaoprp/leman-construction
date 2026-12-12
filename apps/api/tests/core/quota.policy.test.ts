import { describe, it, expect } from 'vitest'
import { QuotaPolicy } from '#core/metering/quota.policy'

describe('QuotaPolicy', () => {

  const policy = new QuotaPolicy()

  it('should allow consumption under limit (soft)', () => {

    const result = policy.evaluate({
      current: 50,
      amount: 0,
      limit: 100,
      mode: 'soft'
    })

    expect(result.isAllowed).toBe(true)
    expect(result.remaining).toBe(50)
    expect(result.overage).toBe(0)
  })

  it('should allow overage in soft mode', () => {

    const result = policy.evaluate({
      current: 120,
      amount: 0,
      limit: 100,
      mode: 'soft'
    })

    expect(result.isAllowed).toBe(true)
    expect(result.overage).toBe(20)
  })

  it('should block in hard mode when exceeded', () => {

    const result = policy.evaluate({
      current: 120,
      amount: 0,
      limit: 100,
      mode: 'hard'
    })

    expect(result.isAllowed).toBe(false)
    expect(result.overage).toBe(20)
  })

  it('should allow unlimited quota', () => {

    const result = policy.evaluate({
      current: 999999,
      amount: 0,
      limit: null,
      mode: 'soft'
    })

    expect(result.isAllowed).toBe(true)
    expect(result.remaining).toBe(Infinity)
  })

})
