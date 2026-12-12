import type { HttpContext } from '@adonisjs/core/http'
import { TenantDbManager } from './tenant_db_manager.js'
import type { TenantDbConfig } from '@saas-blueprint/shared'
import { z } from 'zod'
import db from './master_db.js'
import { logger } from './logger.js'

const DbConfigSchema = z.object({
  provider: z.string(),
  host: z.string(),
  port: z.number(),
  database: z.string(),
  user: z.string(),
  ssl: z.union([z.boolean(), z.record(z.any())]),
})

const ORG_ID_HEADER = 'x-org-id'
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Tenant resolver — production pattern (server-authoritative).
 *
 * The client sends `X-Org-Id: <uuid>` as a hint of which organization it
 * wants to act on. The server NEVER trusts this header on its own: it
 * always verifies that the authenticated user actually has a membership
 * row for that org. The header is only a routing hint; the membership
 * table is the source of truth.
 *
 * Errors raised :
 *   401 — no authenticated user on `ctx.auth.user`.
 *   400 — `X-Org-Id` missing or not a UUID.
 *   403 — user has no membership for the requested org.
 *   500 — org row found but `db_*` columns invalid (operator misconfiguration).
 *
 * Successful resolution injects into `ctx.container` :
 *   tenant_db    → pg `Pool` for the tenant DB (LRU-cached by TenantDbManager).
 *   organization → the org row from master.
 *   membership   → the matched `organization_users` row (role, etc.).
 *
 * Future-proofing : tokens scoped to an org (org_id embedded in the access
 * token row) would let us skip the membership lookup on every request. Not
 * needed at our scale — the indexed (user_id, organization_id) lookup is
 * sub-millisecond against Postgres.
 */
export class TenantResolver {
  public async resolve(ctx: HttpContext) {
    // 1. Authenticated user (auth_middleware must run before this resolver).
    const user = ctx.auth?.user as { id: string } | undefined
    if (!user) {
      logger.warn('TenantResolver: no authenticated user')
      throw new TenantResolutionError('unauthorized', 401)
    }

    // 2. Read & validate the X-Org-Id header (client hint).
    const orgIdRaw = ctx.request.header(ORG_ID_HEADER)
    if (!orgIdRaw || typeof orgIdRaw !== 'string') {
      logger.warn({ userId: user.id }, 'TenantResolver: X-Org-Id header missing')
      throw new TenantResolutionError(
        'missing X-Org-Id header',
        400
      )
    }
    const orgId = orgIdRaw.trim().toLowerCase()
    if (!UUID_RE.test(orgId)) {
      logger.warn({ userId: user.id, orgId }, 'TenantResolver: X-Org-Id is not a UUID')
      throw new TenantResolutionError(
        'X-Org-Id must be a UUID',
        400
      )
    }

    // 3. Server-authoritative membership check: the user MUST have a row
    //    for this org. The header is never trusted alone.
    const row = await db
      .from('organization_users as ou')
      .join('organizations as o', 'o.id', 'ou.organization_id')
      .where('ou.user_id', user.id)
      .andWhere('ou.organization_id', orgId)
      .select(
        'o.id as id',
        'o.name as name',
        'o.slug as slug',
        'o.db_provider as db_provider',
        'o.db_host as db_host',
        'o.db_port as db_port',
        'o.db_name as db_name',
        'o.db_username as db_username',
        'o.db_ssl as db_ssl',
        'ou.role as role'
      )
      .first()

    if (!row) {
      logger.warn(
        { userId: user.id, orgId },
        'TenantResolver: user has no membership for this org'
      )
      throw new TenantResolutionError(
        'no membership for this organization',
        403
      )
    }

    // 4. Validate db_* columns (operator misconfiguration => 500).
    const pool = await poolFromRow(row)

    // 5. Inject into the request scope.
    ctx.container.singleton('tenant_db', () => pool)
    ctx.container.singleton('organization', () => row)
    ctx.container.singleton('membership', () => ({
      organizationId: row.id,
      userId: user.id,
      role: row.role,
    }))

    logger.info(
      { orgId: row.id, userId: user.id, role: row.role },
      'TenantResolver: resolution successful'
    )

    return pool
  }

  /**
   * La base d'une organisation, depuis son seul identifiant — pour ce qui n'a
   * pas de requête HTTP authentifiée sous la main (un outil MCP lié à un
   * locataire). L'appartenance n'est PAS vérifiée ici : c'est à l'appelant
   * de savoir pour qui il agit.
   */
  public static async poolForOrganization(organizationId: string) {
    const row = await db
      .from('organizations as o')
      .where('o.id', organizationId)
      .select(
        'o.id as id',
        'o.db_provider as db_provider',
        'o.db_host as db_host',
        'o.db_port as db_port',
        'o.db_name as db_name',
        'o.db_username as db_username',
        'o.db_ssl as db_ssl'
      )
      .first()
    if (!row) throw new TenantResolutionError('unknown organization', 403)
    return poolFromRow({ ...row, id: row.id ?? organizationId })
  }
}

/** Le pool de la base d'une organisation, depuis ses colonnes `db_*` validées. */
async function poolFromRow(row: {
  id: string
  db_provider: string
  db_host: string
  db_port: number
  db_name: string
  db_username: string
  db_ssl: TenantDbConfig['ssl']
}) {
  const config: TenantDbConfig = {
    provider: row.db_provider,
    host: row.db_host,
    port: row.db_port,
    database: row.db_name,
    user: row.db_username,
    ssl: row.db_ssl,
  }
  try {
    DbConfigSchema.parse(config)
  } catch (error) {
    logger.error(
      { error, orgId: row.id },
      'TenantResolver: invalid tenant DB configuration (operator must complete db_* columns)'
    )
    throw new TenantResolutionError(
      'invalid tenant DB configuration',
      500
    )
  }

  return TenantDbManager.getPool(config)
}

/**
 * Domain-specific error carrying an HTTP status so the middleware can map
 * it to a clean response instead of a generic 500.
 */
export class TenantResolutionError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 401 | 403 | 500
  ) {
    super(message)
    this.name = 'TenantResolutionError'
  }
}
