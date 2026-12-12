import { describe, it, expect, beforeEach, vi } from 'vitest'
import { RedisQuotaReservation } from '#infrastructure/quota/redis.quota.reservation'
import { redisClient } from '#infrastructure/queue'

vi.mock('#start/env', () => ({
  default: { get: () => undefined }
}))

describe('RedisQuotaReservation Integration', () => {

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('should strictly allow only limit', async () => {

    const LIMIT = 5
    const TENANT = 'integration_test'
    const METRIC = 'atomic'

    const state: Record<string, number> = {}

    vi.spyOn(redisClient, 'script').mockResolvedValue('sha')

    vi.spyOn(redisClient, 'evalsha').mockImplementation(async (_sha, _keys, key, limit, amount) => {
      const k = key as string
      const l = Number(limit)
      const a = Number(amount)
      const current = state[k] || 0

      if (current + a > l) {
        return [0, current]
      }

      state[k] = current + a
      return [1, state[k]]
    })

    const adapter = new RedisQuotaReservation()

    const results = await Promise.all(
      Array.from({ length: 20 }).map(() =>
        adapter.reserve({
          tenantId: TENANT,
          metric: METRIC,
          amount: 1,
          limit: LIMIT
        })
      )
    )

    const isAllowed = results.filter(r => r.isAllowed).length
    expect(isAllowed).toBe(LIMIT)
  })

})
