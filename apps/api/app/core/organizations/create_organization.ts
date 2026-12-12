import type { OrganizationRepositoryPort } from '#core/ports/organization.repository.port.js'
import type { AuditPort } from '#core/observability/audit.port.js'
import type { Organization } from './organization.types.js'

export interface CreateOrganizationInput {
  name: string
  slug: string
  ownerUserId: string
}

export type CreateOrganizationError =
  | { code: 'slug_taken' }
  | { code: 'invalid_slug' }

export type CreateOrganizationOutcome =
  | { ok: true; organization: Organization }
  | { ok: false; error: CreateOrganizationError }

/**
 * Create an organization with the calling user as owner.
 *
 * Slug must be URL-safe (lowercase alphanum + hyphen); enforced at the use-
 * case level so the rule is testable without HTTP. Slug uniqueness is
 * checked before insertion (race conditions are rejected by the DB unique
 * constraint on `organizations.slug` anyway).
 *
 * On success, emits an `organization.created` audit event (best-effort:
 * audit failure does NOT roll back the org — auditing is observability,
 * not domain invariant).
 *
 * Tenant DB provisioning (Neon branch creation, tenant migrations) is OUT
 * OF SCOPE for MVP. `dbName` is set conventionally; the operator
 * provisions the actual database out-of-band per
 * `Bouclage-LIVE-v1-manuel.md` until C3+ when a job will automate it.
 */
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/

export async function createOrganization(
  input: CreateOrganizationInput,
  deps: { orgRepo: OrganizationRepositoryPort; audit: AuditPort }
): Promise<CreateOrganizationOutcome> {
  if (!SLUG_RE.test(input.slug)) {
    return { ok: false, error: { code: 'invalid_slug' } }
  }
  if (await deps.orgRepo.slugExists(input.slug)) {
    return { ok: false, error: { code: 'slug_taken' } }
  }

  const organization = await deps.orgRepo.create({
    name: input.name,
    slug: input.slug,
    ownerUserId: input.ownerUserId,
    dbName: `tenant_${input.slug.replace(/-/g, '_')}`,
  })

  await deps.audit
    .log({
      tenantId: organization.id,
      actorUserId: input.ownerUserId,
      type: 'organization.created',
      payload: { name: organization.name, slug: organization.slug },
    })
    .catch(() => {
      // best-effort — observability must not break domain
    })

  return { ok: true, organization }
}
