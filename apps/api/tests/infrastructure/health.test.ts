import { describe, it, expect, vi } from 'vitest'

/**
 * La sonde de santé répond vite, et ne dit vrai que ce qu'elle a vérifié.
 *
 * Mesuré le 2026-10-18 sur le premier build démarré : Redis éteint, `ping()`
 * attendait la reconnexion et `/health` ne répondait JAMAIS — la plateforme
 * aurait lu un délai dépassé, sans savoir quelle dépendance tombait. Et
 * `tenant_sample` valait `true` alors que sa vérification était commentée.
 */

vi.mock('../../app/infrastructure/master_db.js', () => ({
  default: { rawQuery: vi.fn().mockResolvedValue({}) },
}))
vi.mock('../../app/infrastructure/redis_client.js', () => ({
  redisClient: { ping: () => new Promise(() => {}), info: vi.fn() },
}))
vi.mock('../../app/infrastructure/s3.js', () => ({
  s3Client: { listBuckets: () => ({ promise: () => Promise.resolve({}) }) },
}))
vi.mock('../../app/infrastructure/logger.js', () => ({ logger: { error: vi.fn() } }))
vi.mock('../../app/infrastructure/tenant_db_manager.js', () => ({ TenantDbManager: {} }))

const { checkHealth } = await import('../../app/infrastructure/health.js')

describe('checkHealth', () => {
  it('names a dependency that does not answer instead of hanging on it', async () => {
    const started = Date.now()
    const health = await checkHealth({ timeoutMs: 50 })

    expect(Date.now() - started).toBeLessThan(1000)
    expect(health.ok).toBe(false)
    expect(health.redis).toBe(false)
    expect(health.master_db).toBe(true)
    expect(health.s3).toBe(true)
  })

  it('does not claim a tenant check it never ran', async () => {
    const health = await checkHealth({ timeoutMs: 50 })
    expect(health.tenant_sample).toBeNull()
  })
})
