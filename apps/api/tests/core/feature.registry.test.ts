import { describe, it, expect } from 'vitest'
import { FeatureRegistry } from '#core/feature-flags/feature.registry'

describe('FeatureRegistry', () => {
    it('should expose default features', () => {
        expect(FeatureRegistry.advanced_pdf).toBeDefined()
        expect(FeatureRegistry.beta_dashboard).toBeDefined()
        expect(FeatureRegistry.advanced_pdf.isEnabledByDefault).toBe(false)
    })
})
