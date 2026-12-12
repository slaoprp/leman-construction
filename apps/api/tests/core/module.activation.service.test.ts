import { describe, it, expect, vi } from 'vitest'
import { ModuleActivationService } from '#core/module-system/module.activation.service'

describe('ModuleActivationService', () => {
    // Mock Module Registry
    const mockRegistry = {
        core: {
            name: 'core',
            dependencies: [],
            requiredPlanCapabilities: []
        },
        advanced_pdf: {
            name: 'advanced_pdf',
            dependencies: ['core'],
            requiredPlanCapabilities: ['pdf_export']
        },
        api: {
            name: 'api',
            dependencies: ['core'],
            requiredPlanCapabilities: ['api_access']
        }
    }

    // Mock Plan Registry
    const mockPlanRegistry = {
        get: vi.fn()
    }

    const service = new ModuleActivationService(
        mockRegistry,
        mockPlanRegistry as any
    )

    it('should activate basic modules for simple plan', () => {
        mockPlanRegistry.get.mockReturnValue({
            name: 'basic',
            modules: [] // No capabilities
        })

        const active = service.getActiveModules({ tenantId: 't1', planId: 'basic' })
        expect(active).toHaveLength(1)
        expect(active[0].name).toBe('core')
    })

    it('should activate advanced modules if plan has capabilities', () => {
        mockPlanRegistry.get.mockReturnValue({
            name: 'pro',
            modules: ['pdf_export', 'api_access']
        })

        const active = service.getActiveModules({ tenantId: 't1', planId: 'pro' })
        expect(active).toHaveLength(3) // core, advanced_pdf, api
    })

    it('should throw if dependency is missing due to capability mismatch', () => {
        // Create an invalid scenario where a module is active but its dependency isn't
        const invalidRegistry = {
            core: {
                name: 'core',
                dependencies: [],
                requiredPlanCapabilities: ['some_rare_cap'] 
            },
            mod: {
                name: 'mod',
                dependencies: ['core'],
                requiredPlanCapabilities: [] // Always active
            }
        }
        
        const invalidService = new ModuleActivationService(invalidRegistry, mockPlanRegistry as any)
        
        mockPlanRegistry.get.mockReturnValue({
            name: 'basic',
            modules: []
        })

        // 'mod' is active (no reqs), but 'core' is inactive (missing rare_cap)
        // 'mod' depends on 'core', so this should fail validation
        expect(() => invalidService.getActiveModules({ tenantId: 't1', planId: 'basic' }))
            .toThrow(/missing dependency: core/)
    })
})
