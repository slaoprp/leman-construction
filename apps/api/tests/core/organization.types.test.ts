import { describe, it, expect } from 'vitest'
import type {
  Organization,
  OrganizationMembership,
} from '#core/organizations/organization.types'

describe('Organization types', () => {
  it('Organization carries identity + DB provisioning hints', () => {
    const org: Organization = {
      id: 'o1',
      name: 'Acme',
      slug: 'acme',
      planId: null,
      dbProvider: 'neon',
      dbName: 'tenant_acme',
      dbHost: null,
      createdAt: new Date('2026-06-19T00:00:00Z'),
    }
    expect(org.slug).toBe('acme')
    expect(org.dbProvider).toBe('neon')
    expect(org.planId).toBeNull()
  })

  it('OrganizationMembership enumerates the supported roles', () => {
    const roles: OrganizationMembership['role'][] = [
      'owner',
      'admin',
      'member',
    ]
    for (const role of roles) {
      const m: OrganizationMembership = {
        organizationId: 'o1',
        userId: 'u1',
        role,
        createdAt: new Date(),
      }
      expect(m.role).toBe(role)
    }
  })
})
