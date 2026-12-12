import { describe, it, expect } from 'vitest'
import { TenantDashboardStats } from '#core/dashboard/dashboard.types'

describe('Dashboard Types', () => {
    it('should allow valid dashboard stats structure', () => {
        const stats: TenantDashboardStats = {
            tenantId: 't1',
            planId: 'p1',
            usage: [{ metric: 'm1', used: 10 }],
            quotas: [{ metric: 'm1', remaining: 100, limit: 200 }],
            modules: [{ module: 'mod1', isEnabled: true }]
        }
        expect(stats.tenantId).toBe('t1')
    })
})
