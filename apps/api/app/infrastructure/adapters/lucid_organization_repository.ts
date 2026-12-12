import type { OrganizationRepositoryPort } from '#core/ports/organization.repository.port.js'
import type {
  Organization,
  OrganizationMembership,
} from '#core/organizations/organization.types.js'
import db from '#infrastructure/master_db.js'

/**
 * Lucid implementation of `OrganizationRepositoryPort`. Uses the master DB
 * (organizations + organization_users + plans tables).
 *
 * `create` runs in a transaction so the org and the owner membership are
 * never out of sync (a failed membership insert rolls the org back).
 */
export class LucidOrganizationRepository implements OrganizationRepositoryPort {
  public async create(input: {
    name: string
    slug: string
    ownerUserId: string
    dbProvider?: string
    dbName: string
  }): Promise<Organization> {
    return db.transaction(async (trx) => {
      const [row] = await trx
        .table('organizations')
        .insert({
          name: input.name,
          slug: input.slug,
          db_provider: input.dbProvider ?? 'neon',
          db_name: input.dbName,
          db_ssl: true,
        })
        .returning(['id', 'created_at'])

      await trx.table('organization_users').insert({
        organization_id: row.id,
        user_id: input.ownerUserId,
        role: 'owner',
      })

      return {
        id: row.id,
        name: input.name,
        slug: input.slug,
        planId: null,
        dbProvider: input.dbProvider ?? 'neon',
        dbName: input.dbName,
        dbHost: null,
        createdAt: new Date(row.created_at ?? Date.now()),
      }
    })
  }

  public async listByUserId(
    userId: string
  ): Promise<
    Array<Organization & { role: OrganizationMembership['role'] }>
  > {
    const rows = await db
      .from('organizations as o')
      .join('organization_users as ou', 'ou.organization_id', 'o.id')
      .where('ou.user_id', userId)
      .select(
        'o.id',
        'o.name',
        'o.slug',
        'o.plan_id',
        'o.db_provider',
        'o.db_name',
        'o.db_host',
        'o.created_at',
        'ou.role'
      )

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      planId: r.plan_id,
      dbProvider: r.db_provider,
      dbName: r.db_name,
      dbHost: r.db_host,
      createdAt: new Date(r.created_at),
      role: r.role,
    }))
  }

  public async slugExists(slug: string): Promise<boolean> {
    const row = await db
      .from('organizations')
      .whereRaw('lower(slug) = lower(?)', [slug])
      .select('id')
      .first()
    return !!row
  }

  public async updatePlan(
    organizationId: string,
    planId: string
  ): Promise<void> {
    await db
      .from('organizations')
      .where('id', organizationId)
      .update({ plan_id: planId, updated_at: new Date() })
  }

  public async getPlanByName(name: string): Promise<{ id: string } | null> {
    return await db
      .from('plans')
      .where('name', name)
      .select('id')
      .first()
  }
}
