import { RateLimiterRedis, RateLimiterRes } from 'rate-limiter-flexible'
import { redisClient } from './redis_client.js'
import { opsPolicy } from '#config/ops.policy.js'

/**
 * Un refus de `consume()` n'est un dépassement que s'il porte un `RateLimiterRes`.
 *
 * L'autre refus est une `Error` : Redis ne répond pas. Rendre `false` dans ce
 * cas annonçait « trop de requêtes » à tous les cabinets pendant une panne,
 * sans une ligne de journal. L'erreur remonte : c'est une panne, elle se dit
 * comme telle (`audit:silence`).
 */
function rethrowUnlessLimitReached(reason: unknown): void {
  if (!(reason instanceof RateLimiterRes)) throw reason
}

export class RateLimitService {
  private static limiters: Map<string, RateLimiterRedis> = new Map()

  public static getLimiter(key: string, points: number, duration: number) {
    if (this.limiters.has(key)) {
      return this.limiters.get(key)!
    }

    const limiter = new RateLimiterRedis({
      storeClient: redisClient,
      keyPrefix: `rl:${key}`,
      points,
      duration
    })

    this.limiters.set(key, limiter)
    return limiter
  }

  public static async checkTenantLimit(tenantId: string, type: 'requests' | 'pdf', policy = opsPolicy) {
    if (!policy.rateLimit.enabled) return true

    const points = type === 'requests' 
      ? policy.rateLimit.perTenant.requestsPerMinute 
      : policy.rateLimit.perTenant.pdfPerMinute

    const limiter = this.getLimiter(`tenant:${tenantId}:${type}`, points, 60)
    
    try {
      await limiter.consume(tenantId)
      return true
    } catch (reason) {
      rethrowUnlessLimitReached(reason)
      return false
    }
  }

  public static async checkLoginLimit(ip: string, email: string) {
    if (!opsPolicy.rateLimit.enabled) return true

    const key = `login:${ip}:${email}`
    const limiter = this.getLimiter(
      'login', 
      opsPolicy.rateLimit.login.attemptsPerMinute, 
      60
    )

    try {
      await limiter.consume(key)
      return true
    } catch (reason) {
      rethrowUnlessLimitReached(reason)
      return false
    }
  }
}
