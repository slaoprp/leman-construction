import { describe, it, expect, vi } from 'vitest'
import { PlanSynchronizer } from '#core/billing/plan.synchronizer'

describe('PlanSynchronizer', () => {
  it('should update organization plan correctly', async () => {
    const mockRepo = {
      getPlanByName: vi.fn().mockResolvedValue({ id: 'plan_123' }),
      updatePlan: vi.fn().mockResolvedValue(true)
    }

    const synchronizer = new PlanSynchronizer(mockRepo as any)

    await synchronizer.syncPlan('org_1', 'pro')

    expect(mockRepo.getPlanByName).toHaveBeenCalledWith('pro')
    expect(mockRepo.updatePlan).toHaveBeenCalledWith('org_1', 'plan_123')
  })

  it('should throw if plan not found', async () => {
    const mockRepo = {
      getPlanByName: vi.fn().mockResolvedValue(null), // simulate not found
      updatePlan: vi.fn()
    }

    const synchronizer = new PlanSynchronizer(mockRepo as any)

    await expect(synchronizer.syncPlan('org_1', 'unknown')).rejects.toThrow('PLAN_NOT_FOUND')
    expect(mockRepo.updatePlan).not.toHaveBeenCalled()
  })
})
