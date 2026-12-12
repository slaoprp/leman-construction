import { describe, it, expect } from 'vitest'
import { FeatureContext } from '#core/feature-flags/feature.context'

describe('FeatureContext', () => {
    it('should require tenantId', () => {
        const ctx: FeatureContext = {
            tenantId: 'tenant_1',
            planId: 'pro'
        }

        expect(ctx.tenantId).toBe('tenant_1')
    })
})
