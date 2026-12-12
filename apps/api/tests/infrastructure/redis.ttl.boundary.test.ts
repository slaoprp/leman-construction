import { describe, it, expect, vi } from 'vitest'
import { RedisQuotaReservation } from '#infrastructure/quota/redis.quota.reservation'

describe('RedisQuotaReservation TTL Boundary', () => {
    it('should always return at least 1 second', () => {
        const adapter = new RedisQuotaReservation()
        // Access private method via any cast
        const getSeconds = (adapter as any).getSecondsUntilEndOfMonth.bind(adapter)
        
        const seconds = getSeconds()
        expect(seconds).toBeGreaterThan(0)
        expect(Number.isInteger(seconds)).toBe(true)
    })
})
