import { describe, it, expect, vi } from 'vitest'
import { TenantCapabilitiesService } from '#core/tenant/tenant.capabilities.service'

describe('TenantCapabilitiesService', () => {

    // Mocks
    const planRepo = {
        getTenantPlan: vi.fn(),
        getPlan: vi.fn()
    } as any

    const planResolver = {} as any

    const moduleActivation = {
        getActiveModules: vi.fn()
    } as any

    const featureEngine = {
        isEnabled: vi.fn()
    } as any

    const remainingQuota = {
        getRemaining: vi.fn()
    } as any

    const service = new TenantCapabilitiesService(
        planRepo,
        planResolver,
        moduleActivation,
        featureEngine,
        remainingQuota
    )

    it('should return capabilities for valid tenant', async () => {
        // Mock Plan
        const mockPlan = {
            name: 'pro',
            metering: {
                pdf_export: { included: 100 }
            }
        }
        planRepo.getTenantPlan.mockResolvedValue(mockPlan)

        // Mock Modules
        moduleActivation.getActiveModules.mockReturnValue([
            { name: 'mod_a' }
        ])

        // Mock Features
        featureEngine.isEnabled.mockResolvedValue(true)

        // Mock Remaining Quota
        remainingQuota.getRemaining.mockResolvedValue({
            remaining: 50,
            limit: 100,
            mode: 'hard'
        })

        const capabilities = await service.getCapabilities('t1')

        expect(capabilities.planId).toBe('pro')
        expect(capabilities.modules).toContain('mod_a')
        expect(capabilities.quotas['pdf_export'].remaining).toBe(50)
    })

    it('should throw if plan not found', async () => {
        planRepo.getTenantPlan.mockResolvedValue(null)
        await expect(service.getCapabilities('t2')).rejects.toThrow(/Plan not found/)
    })
})
