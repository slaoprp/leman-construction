import { describe, it, expect } from 'vitest'
import { ModuleRegistry } from '#core/module-system/module.registry'

describe('ModuleRegistry', () => {
    it('should export core module definition', () => {
        expect(ModuleRegistry.core).toBeDefined()
        expect(ModuleRegistry.core.name).toBe('core')
    })
})
