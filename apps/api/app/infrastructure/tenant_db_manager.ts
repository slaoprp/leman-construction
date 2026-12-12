import { Pool, PoolConfig } from 'pg'
import { LRUCache } from 'lru-cache'
import { TenantDbConfig } from '@saas-blueprint/shared'
import { logger } from './logger.js'
import { opsPolicy } from '#config/ops.policy.js'

export class TenantDbManager {
  private static pools = new LRUCache<string, Pool>({
    max: opsPolicy.database.maxActiveTenantPools,
    ttl: opsPolicy.database.poolTtlMinutes * 60 * 1000,
    dispose: (pool, key) => {
      logger.info({ key }, `[TenantPool] Evicting idle pool. Active pools: ${TenantDbManager.pools.size}`)
      pool.end().catch((err) => logger.error({ err, key }, '[TenantPool] Error closing evicted pool'))
    }
  })

  /**
   * Generates a unique cache key based on provider, host, and database.
   */
  private static getCacheKey(config: TenantDbConfig): string {
    return `${config.provider}:${config.host}:${config.database}`
  }

  /**
   * Builds the database connection configuration based on the provider.
   */
  private static buildConnectionPoolConfig(config: TenantDbConfig): PoolConfig {
    const baseConfig: PoolConfig = {
      user: config.user,
      host: config.host,
      database: config.database,
      port: config.port,
      max: 15,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    }

    if (config.provider === 'neon') {
      return {
        ...baseConfig,
        ssl: config.ssl || { rejectUnauthorized: false }
      }
    }

    if (config.provider === 'rds') {
      return {
        ...baseConfig,
        ssl: config.ssl || true
      }
    }

    return baseConfig
  }

  public static async getPool(config: TenantDbConfig): Promise<Pool> {
    const cacheKey = this.getCacheKey(config)

    if (this.pools.has(cacheKey)) {
      return this.pools.get(cacheKey)!
    }

    const poolConfig = this.buildConnectionPoolConfig(config)
    const pool = new Pool(poolConfig)

    this.pools.set(cacheKey, pool)
    logger.info({ cacheKey }, `[TenantPool] New pool created. Active pools: ${this.pools.size}`)
    
    pool.on('error', (err) => {
      logger.error({ err, cacheKey }, '[TenantPool] Unexpected error on idle client')
      this.pools.delete(cacheKey)
    })

    return pool
  }

  public static async closePool(config: TenantDbConfig): Promise<void> {
    const cacheKey = this.getCacheKey(config)
    const pool = this.pools.get(cacheKey)
    if (pool) {
      await pool.end()
      this.pools.delete(cacheKey)
      logger.info({ cacheKey }, `[TenantPool] Pool manually closed. Active pools: ${this.pools.size}`)
    }
  }
}
