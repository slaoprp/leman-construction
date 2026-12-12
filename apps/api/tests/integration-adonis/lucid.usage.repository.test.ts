import { describe, it, expect, vi, beforeEach } from 'vitest'
import { LucidUsageRepository } from '#infrastructure/adapters/lucid_usage_repository'

describe('LucidUsageRepository', () => {
  let mockDb: any

  beforeEach(() => {
    mockDb = {
      table: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      onConflict: vi.fn().mockReturnThis(),
      ignore: vi.fn().mockResolvedValue(undefined),
      merge: vi.fn().mockResolvedValue(undefined),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      whereRaw: vi.fn().mockReturnThis(),
      sum: vi.fn().mockReturnThis(),
      first: vi.fn()
    }
  })

  it('should record an event correctly', async () => {
    const repo = new LucidUsageRepository(mockDb)
    const event = { metric: 'api_request', value: 1, sourceId: 'abc', organizationId: 'org_1' }

    await repo.record(event)

    expect(mockDb.table).toHaveBeenCalledWith('usage_events')
    expect(mockDb.insert).toHaveBeenCalledWith(expect.objectContaining({ metric: 'api_request', source_id: 'abc' }))
  })

  it('should return 0 when monthly usage total is not found', async () => {
    const repo = new LucidUsageRepository(mockDb)
    mockDb.first.mockResolvedValue(null)

    const total = await repo.getMonthlyUsageTotal('api_request', 2, 2026)

    expect(total).toBe(0)
  })
})
