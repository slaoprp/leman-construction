import { describe, it, expect } from 'vitest'
import { ModuleDependencyValidator } from '#core/module-system/module.dependency.validator'

describe('ModuleDependencyValidator', () => {
  const validator = new ModuleDependencyValidator()

  it('should validate module without dependency', () => {
    expect(() => validator.validate([
      { name: 'core', dependencies: [] }
    ])).not.toThrow()
  })

  it('should validate module with satisfied dependency', () => {
    expect(() => validator.validate([
      { name: 'core', dependencies: [] },
      { name: 'mod', dependencies: ['core'] }
    ])).not.toThrow()
  })

  it('should throw if dependency is missing', () => {
    expect(() => validator.validate([
      { name: 'mod', dependencies: ['core'] }
    ])).toThrow(/missing dependency: core/)
  })
})
