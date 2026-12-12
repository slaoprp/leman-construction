import type {
  Organization,
  OrganizationMembership,
} from '#core/organizations/organization.types.js'

/**
 * Organization repository port.
 *
 * `create` is transactional: inserts the org and the owner membership in
 * one shot. Implementations choose how (Lucid transaction in production,
 * single map in test in-memory adapter).
 */
export interface OrganizationRepositoryPort {
  /** Create org + owner membership atomically. Returns the created org. */
  create(input: {
    name: string
    slug: string
    ownerUserId: string
    dbProvider?: string
    dbName: string
  }): Promise<Organization>

  /** All orgs where the user is a member, with their role. */
  listByUserId(userId: string): Promise<
    Array<Organization & { role: OrganizationMembership['role'] }>
  >

  /** Slug uniqueness check (case-insensitive). */
  slugExists(slug: string): Promise<boolean>

  /** Legacy methods kept for billing.service.ts compatibility. */
  updatePlan(organizationId: string, planId: string): Promise<void>
  getPlanByName(name: string): Promise<{ id: string } | null>
}
