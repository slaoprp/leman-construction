import { describe, it, expect } from 'vitest'
import { KERNEL_VERSION } from '../../app/core/kernel.version'

describe('Kernel Version', () => {
  it('should be defined', () => {
    expect(KERNEL_VERSION).toBeDefined()
    expect(typeof KERNEL_VERSION).toBe('string')
    expect(KERNEL_VERSION.length).toBeGreaterThan(0)
  })

  it('should follow semantic versioning (X.Y.Z)', () => {
    const semverRegex = /^\d+\.\d+\.\d+$/
    expect(KERNEL_VERSION).toMatch(semverRegex)
  })
})
