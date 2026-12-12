import { describe, it, expect } from 'vitest'
import { FeatureRepositoryPort } from '#core/feature-flags/feature.port'

describe('FeatureRepositoryPort', () => {
    it('should match contract shape', () => {
        const repo: FeatureRepositoryPort = {
            getStrategy: async () => null
        }

        expect(typeof repo.getStrategy).toBe('function')
    })
})
