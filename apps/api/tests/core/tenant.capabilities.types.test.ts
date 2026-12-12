import { describe, it, expect } from 'vitest'
import { TenantCapabilities } from '#core/tenant/tenant.capabilities.types'

describe('TenantCapabilities type', () => {
  it('should match expected structure', () => {
    // Construct a full object to satisfy the type definition
    // This serves as documentation and regression testing for key fields
    const mock: TenantCapabilities = {
      tenantId: 't1',
      planId: 'pro',
      modules: ['billing', 'dashboard'],
      features: {
        advanced_pdf: true,
        beta_dashboard: false
      },
      quotas: {
        pdf_generation: {
          metric: 'pdf_generation',
          limit: 1000,
          remaining: 500,
          mode: 'hard'
        }
      }
    }

    expect(mock.planId).toBe('pro')
    expect(mock.tenantId).toBe('t1')

    // Validate Modules array
    expect(Array.isArray(mock.modules)).toBe(true)
    expect(mock.modules).toContain('billing')

    // Validate Features object
    expect(typeof mock.features.advanced_pdf).toBe('boolean')
    
    // Validate Quotas object structure
    expect(mock.quotas.pdf_generation.mode).toBe('hard')
    expect(mock.quotas.pdf_generation.limit).toBe(1000)
    expect(mock.quotas.pdf_generation.metric).toBe('pdf_generation')
  })
})
