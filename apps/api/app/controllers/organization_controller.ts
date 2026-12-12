import type { HttpContext } from '@adonisjs/core/http'
import { z } from 'zod'
import { LucidOrganizationRepository } from '#infrastructure/adapters/lucid_organization_repository.js'
import { DbAuditAdapter } from '#infrastructure/observability/db.audit.adapter.js'
import { createOrganization } from '#core/organizations/create_organization.js'
import type { OrganizationRepositoryPort } from '#core/ports/organization.repository.port.js'
import type { AuditPort } from '#core/observability/audit.port.js'

/**
 * Organization controller — MVP CRUD endpoints.
 *
 *   POST /v1/organizations    → create + owner membership + audit
 *   GET  /v1/organizations/me → list orgs for the authenticated user
 *
 * Both require an authenticated user (Adonis Auth `api` guard).
 *
 * The constructor accepts optional factories so tests can inject in-memory
 * adapters. Production wiring
 * uses Lucid + master DB.
 */

const createSchema = z.object({
  name: z.string().min(1, 'name required').max(100),
  slug: z.string().min(1, 'slug required').max(40),
})

export default class OrganizationController {
  constructor(
    private orgRepoFactory: () => OrganizationRepositoryPort = () =>
      new LucidOrganizationRepository(),
    private auditFactory: () => AuditPort = () => new DbAuditAdapter()
  ) {}

  public async create({ request, response, auth }: HttpContext) {
    const parsed = createSchema.safeParse(request.body())
    if (!parsed.success) {
      return response.badRequest({ error: 'invalid_input', errors: parsed.error.flatten() })
    }

    const user = auth.user!
    const outcome = await createOrganization(
      {
        name: parsed.data.name,
        slug: parsed.data.slug.toLowerCase(),
        ownerUserId: (user as { id: string }).id,
      },
      { orgRepo: this.orgRepoFactory(), audit: this.auditFactory() }
    )

    if (!outcome.ok) {
      const status =
        outcome.error.code === 'slug_taken' ? 'conflict' : 'badRequest'
      return response[status]({ error: outcome.error.code })
    }

    return response.created({ organization: outcome.organization })
  }

  public async listMine({ response, auth }: HttpContext) {
    const user = auth.user!
    const orgs = await this.orgRepoFactory().listByUserId(
      (user as { id: string }).id
    )
    return response.ok({ organizations: orgs })
  }
}
