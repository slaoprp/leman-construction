import { describe, it, expect, vi, afterEach } from 'vitest'

/**
 * RateLimitService — un dépassement n'est pas une panne.
 *
 * `rate-limiter-flexible` rejette avec un `RateLimiterRes` quand la limite est
 * atteinte, et avec une `Error` quand Redis ne répond pas. Le `catch` rendait
 * `false` dans les deux cas : une panne Redis se lisait « trop de requêtes »
 * pour tous les cabinets, sans une ligne de journal (`audit:silence`).
 */

vi.mock('../../app/infrastructure/redis_client.js', () => ({ redisClient: {} }))

const { RateLimitService } = await import('../../app/infrastructure/rate_limit_service.js')
const { RateLimiterRes } = await import('rate-limiter-flexible')

const policy = {
  rateLimit: { enabled: true, perTenant: { requestsPerMinute: 10, pdfPerMinute: 1 } },
} as any

function limiterRejectingWith(reason: unknown) {
  vi.spyOn(RateLimitService, 'getLimiter').mockReturnValue({
    consume: vi.fn().mockRejectedValue(reason),
  } as any)
}

afterEach(() => vi.restoreAllMocks())

describe('RateLimitService.checkTenantLimit', () => {
  it('answers false when the limit is actually reached', async () => {
    limiterRejectingWith(new RateLimiterRes(0, 30_000))
    await expect(RateLimitService.checkTenantLimit('org-1', 'requests', policy)).resolves.toBe(false)
  })

  it('lets a store failure surface instead of passing it off as a reached limit', async () => {
    limiterRejectingWith(new Error('connect ECONNREFUSED 127.0.0.1:6379'))
    await expect(RateLimitService.checkTenantLimit('org-1', 'requests', policy)).rejects.toThrow(
      'ECONNREFUSED'
    )
  })
})
