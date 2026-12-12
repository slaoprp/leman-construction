/**
 * Organization aggregate — master catalog.
 *
 * `dbProvider`/`dbName` are populated on creation but the actual provisioning
 * of the tenant DB (Neon branch creation, tenant migrations) is out of scope
 * here. For MVP, that provisioning is manual (cf. `Bouclage-LIVE-v1-manuel.md`
 * in the vault). A future job (`ProvisionTenantDbJob`) will fill the gap.
 */
export interface Organization {
  id: string
  name: string
  slug: string
  planId: string | null
  dbProvider: string
  dbName: string
  dbHost: string | null
  createdAt: Date
}

export interface OrganizationMembership {
  organizationId: string
  userId: string
  role: 'owner' | 'admin' | 'member'
  createdAt: Date
}
