import { describe, it, expect } from 'vitest'
import { RolloutStrategy } from '#core/feature-flags/feature.types'

describe('Feature Types', () => {
    it('should define valid rollout strategies', () => {
        const strategy: RolloutStrategy = {
            type: 'global',
            isEnabled: true
        }

        expect(strategy.type).toBe('global')
        expect((strategy as any).isEnabled).toBe(true)
    })
})
