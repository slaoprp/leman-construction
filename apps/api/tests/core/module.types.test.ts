import { describe, it, expect } from 'vitest'
import { ModuleDefinition } from '#core/module-system/module.types'

describe('Module Types', () => {
    it('should type check ModuleDefinition', () => {
        const module: ModuleDefinition = {
            name: 'test',
            dependencies: [],
            requiredPlanCapabilities: ['cap1']
        }
        expect(module.name).toBe('test')
    })
})
