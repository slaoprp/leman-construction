import { describe, it, expect, vi } from 'vitest'
import { TenantDashboardService } from '#core/dashboard/tenant.dashboard.service'

describe('TenantDashboardService', () => {
    
    // Mocks
    const usageReader = {
        getCurrentMonthlyUsage: vi.fn(),
    } as any

    const remainingQuotaService = {
        getRemaining: vi.fn(),
    } as any

    const featureEngine = {
        isEnabled: vi.fn(),
    } as any

    const planResolver = {
        resolve: vi.fn(),
    } as any

    const service = new TenantDashboardService(
        usageReader,
        remainingQuotaService,
        featureEngine,
        planResolver
    )

    it('should aggregate usage and quotas correctly', async () => {
        // Setup Plan
        planResolver.resolve.mockReturnValue({
            name: 'pro',
            modules: ['advanced_pdf'],
            metering: {
                api_request: { included: 1000 }
            }
        })

        // Setup Usage
        usageReader.getCurrentMonthlyUsage
            .mockResolvedValueOnce(500) // api_request
            .mockResolvedValueOnce(10)  // other_metric

        // Setup Quota
        remainingQuotaService.getRemaining
            .mockResolvedValue({ remaining: 500, limit: 1000, mode: 'soft' })

        // Setup Features
        featureEngine.isEnabled.mockResolvedValue(true)

        const stats = await service.getStats({
            tenantId: 'tenant_1',
            planId: 'pro',
            metrics: ['api_request']
        })

        expect(stats.tenantId).toBe('tenant_1')
        
        // Check Usage
        expect(stats.usage[0].metric).toBe('api_request')
        expect(stats.usage[0].used).toBe(500)

        // Check Quota
        expect(stats.quotas[0].metric).toBe('api_request')
        expect(stats.quotas[0].remaining).toBe(500)
        expect(stats.quotas[0].limit).toBe(1000)

        // Check Modules
        expect(stats.modules[0].module).toBe('advanced_pdf')
        expect(stats.modules[0].isEnabled).toBe(true)
    })

    it('should handle unlimited quotas (null limit)', async () => {
        planResolver.resolve.mockReturnValue({
            name: 'custom',
            modules: []
            // metering missing -> unlimited
        })

        usageReader.getCurrentMonthlyUsage.mockResolvedValue(100)
        remainingQuotaService.getRemaining.mockResolvedValue({ remaining: Infinity, limit: null })

        const stats = await service.getStats({
            tenantId: 't2',
            planId: 'custom',
            metrics: ['api_request']
        })

        expect(stats.quotas[0].limit).toBeNull()
        expect(stats.quotas[0].remaining).toBe(Infinity)
    })

    it('should resolve modules based on plan', async () => {
        planResolver.resolve.mockReturnValue({
            name: 'enterprise',
            modules: ['mod_a', 'mod_b']
        })
        
        featureEngine.isEnabled
            .mockResolvedValueOnce(true)
            .mockResolvedValueOnce(false)

        usageReader.getCurrentMonthlyUsage.mockResolvedValue(0)
        remainingQuotaService.getRemaining.mockResolvedValue({ remaining: 0 })

        const stats = await service.getStats({
            tenantId: 't3',
            planId: 'enterprise',
            metrics: []
        })

        expect(stats.modules).toHaveLength(2)
        expect(stats.modules[0]).toEqual({ module: 'mod_a', isEnabled: true })
        expect(stats.modules[1]).toEqual({ module: 'mod_b', isEnabled: false })
    })

    it('should handle empty metrics array', async () => {
        planResolver.resolve.mockReturnValue({ name: 'basic', modules: [] })
        
        const stats = await service.getStats({
            tenantId: 't4',
            planId: 'basic',
            metrics: []
        })

        expect(stats.usage).toEqual([])
        expect(stats.quotas).toEqual([])
    })
})
