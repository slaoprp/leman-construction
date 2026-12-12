import { QuotaReservationPort } from '#core/ports/quota.reservation.port.js'
import { redisClient } from '../redis_client.js'
import { readFileSync } from 'fs'
import { join } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

// Load Lua script
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const luaScript = readFileSync(
  join(__dirname, '../redis/lua/reserve_quota.lua'),
  'utf-8'
)


export class RedisQuotaReservation implements QuotaReservationPort {
  private scriptSha: string | null = null

  constructor() {
    // Attempt to load SHA on init logic could go here, but we'll do lazy load
  }

  /**
   * Calculates seconds until the end of the current UTC month.
   */
  private getSecondsUntilEndOfMonth(): number {
    const now = new Date()
    const currentYear = now.getUTCFullYear()
    const currentMonth = now.getUTCMonth()
    
    // Day 0 of next month is the last day of current month
    const endOfMonth = new Date(Date.UTC(currentYear, currentMonth + 1, 0, 23, 59, 59, 999))
    
    const seconds = Math.ceil((endOfMonth.getTime() - now.getTime()) / 1000)
    return Math.max(seconds, 1)
  }

  /**
   * High-integrity reservation using Redis Lua Scripting.
   */
  async reserve(params: {
    tenantId: string
    metric: string
    amount: number
    limit: number
  }) {
    const key = `quota:{${params.tenantId}}:${params.metric}`
    const ttl = this.getSecondsUntilEndOfMonth()

    const execute = async () => {
      if (!this.scriptSha) {
        this.scriptSha = await redisClient.script('LOAD', luaScript) as string
      }

      return redisClient.evalsha(
        this.scriptSha!,
        1,
        key,
        params.limit,
        params.amount,
        ttl
      ) as Promise<[number, number]>
    }

    let result: [number, number]

    try {
      result = await execute()
    } catch (err: any) {
      if (err.message?.includes('NOSCRIPT')) {
        result = await redisClient.eval(
          luaScript,
          1,
          key,
          params.limit,
          params.amount,
          ttl
        ) as [number, number]
      } else {
        console.error('[RedisQuotaReservation] Lua execution failed', err)
        return {
          isAllowed: false,
          remaining: 0
        }
      }
    }

    const isAllowed = result[0] === 1
    const newValue = result[1] ?? 0

    return {
      isAllowed,
      remaining: params.limit < 0
        ? Infinity
        : Math.max(params.limit - newValue, 0)
    }
  }

  async release(params: {
    tenantId: string
    metric: string
    amount: number
  }): Promise<void> {
    const key = `quota:{${params.tenantId}}:${params.metric}`
    const current = await redisClient.decrby(key, params.amount)
    if (current < 0) {
      await redisClient.set(key, 0)
    }
  }
}
