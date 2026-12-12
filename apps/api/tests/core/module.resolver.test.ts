import { describe, it, expect } from 'vitest'
import { ModuleResolver } from '#core/module-system/module.resolver'

describe('ModuleResolver', () => {
  const resolver = new ModuleResolver()

  it('should return false for unknown module', () => {
    const result = resolver.isEnabled({
      module: 'unknown',
      planModules: ['core']
    })

    expect(result).toBe(false)
  })

  it('should return false if module not in plan', () => {
    const result = resolver.isEnabled({
      module: 'advanced_pdf',
      planModules: ['core']
    })

    expect(result).toBe(false)
  })

  it('should return true if module and dependencies are satisfied', () => {
    const result = resolver.isEnabled({
      module: 'advanced_pdf',
      planModules: ['core', 'advanced_pdf']
    })

    expect(result).toBe(true)
  })

  it('should return false if dependency missing', () => {
    const result = resolver.isEnabled({
      module: 'advanced_pdf',
      planModules: ['advanced_pdf']
    })

    expect(result).toBe(false)
  })
})
