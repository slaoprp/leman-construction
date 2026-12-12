import { describe, it, expect, vi, beforeEach } from 'vitest'
import { TenantDbManager } from '#infrastructure/tenant_db_manager'

/**
 * Tests for `TenantResolver` — server-authoritative tenant resolution.
 *
 * Validates the "X-Org-Id header is a hint, membership is the truth" rule.
 * Mocks master_db's query builder chain just deep enough to exercise the
 * 4 branches (no user → 401, no header → 400, no membership → 403,
 * success → injects into container).
 */

const masterDbMock = {
  from: vi.fn(),
}

vi.mock('#infrastructure/master_db', () => ({
  default: masterDbMock,
}))
vi.mock('#infrastructure/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}))

const {
  TenantResolver,
  TenantResolutionError,
} = await import('#infrastructure/tenant_resolver')

function makeQueryChain(result: unknown) {
  const chain = {
    join: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    first: vi.fn().mockResolvedValue(result),
  }
  return chain
}

function makeCtx(over: {
  userId?: string | null
  orgIdHeader?: string | null
}) {
  const singletons: Record<string, unknown> = {}
  return {
    auth: over.userId === null ? {} : { user: { id: over.userId ?? 'user-1' } },
    request: {
      header: (key: string) => {
        if (key.toLowerCase() === 'x-org-id') return over.orgIdHeader
        return undefined
      },
    },
    container: {
      singleton: (key: string, fn: () => unknown) => {
        singletons[key] = fn()
      },
    },
    _singletons: singletons,
  } as any
}

const VALID_UUID = '11111111-1111-1111-1111-111111111111'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TenantResolver.resolve', () => {
  it('throws 401 when no authenticated user', async () => {
    const resolver = new TenantResolver()
    const ctx = makeCtx({ userId: null, orgIdHeader: VALID_UUID })
    await expect(resolver.resolve(ctx)).rejects.toMatchObject({
      status: 401,
    })
  })

  it('throws 400 when X-Org-Id header is missing', async () => {
    const resolver = new TenantResolver()
    const ctx = makeCtx({ orgIdHeader: null })
    await expect(resolver.resolve(ctx)).rejects.toMatchObject({
      status: 400,
      message: expect.stringContaining('X-Org-Id'),
    })
  })

  it('throws 400 when X-Org-Id is not a UUID', async () => {
    const resolver = new TenantResolver()
    const ctx = makeCtx({ orgIdHeader: 'not-a-uuid' })
    await expect(resolver.resolve(ctx)).rejects.toMatchObject({
      status: 400,
      message: expect.stringContaining('UUID'),
    })
  })

  it('throws 403 when the user has no membership for that org', async () => {
    masterDbMock.from.mockReturnValue(makeQueryChain(undefined))
    const resolver = new TenantResolver()
    const ctx = makeCtx({ userId: 'u1', orgIdHeader: VALID_UUID })
    await expect(resolver.resolve(ctx)).rejects.toMatchObject({
      status: 403,
    })
  })

  it('throws 500 when the org row has invalid db_* columns', async () => {
    masterDbMock.from.mockReturnValue(
      makeQueryChain({
        id: VALID_UUID,
        name: 'Acme',
        slug: 'acme',
        db_provider: 'neon',
        // db_host missing → schema validation fails
        db_host: null,
        db_port: 5432,
        db_name: 'tenant_acme',
        db_username: 'u',
        db_ssl: true,
        role: 'owner',
      })
    )
    const resolver = new TenantResolver()
    const ctx = makeCtx({ userId: 'u1', orgIdHeader: VALID_UUID })
    await expect(resolver.resolve(ctx)).rejects.toMatchObject({
      status: 500,
    })
  })

  it('injects tenant_db + organization + membership on success', async () => {
    const fakePool = { __pool: true }
    vi.spyOn(TenantDbManager, 'getPool').mockResolvedValue(fakePool as any)
    masterDbMock.from.mockReturnValue(
      makeQueryChain({
        id: VALID_UUID,
        name: 'Acme',
        slug: 'acme',
        db_provider: 'neon',
        db_host: 'db.example.com',
        db_port: 5432,
        db_name: 'tenant_acme',
        db_username: 'acme_user',
        db_ssl: true,
        role: 'owner',
      })
    )
    const resolver = new TenantResolver()
    const ctx = makeCtx({ userId: 'user-7', orgIdHeader: VALID_UUID })
    await resolver.resolve(ctx)

    expect(ctx._singletons.tenant_db).toBe(fakePool)
    expect((ctx._singletons.organization as any).id).toBe(VALID_UUID)
    expect((ctx._singletons.membership as any)).toMatchObject({
      organizationId: VALID_UUID,
      userId: 'user-7',
      role: 'owner',
    })
  })

  it('TenantResolutionError carries the HTTP status', () => {
    const err = new TenantResolutionError('boom', 403)
    expect(err.status).toBe(403)
    expect(err.name).toBe('TenantResolutionError')
  })
})

describe('TenantResolver.poolForOrganization', () => {
  it("returns the pool of the organisation's own database", async () => {
    const fakePool = { query: vi.fn() }
    vi.spyOn(TenantDbManager, 'getPool').mockResolvedValue(fakePool as any)
    masterDbMock.from.mockReturnValue(
      makeQueryChain({
        db_provider: 'postgres',
        db_host: 'db.internal',
        db_port: 5432,
        db_name: 'org_acme',
        db_username: 'acme',
        db_ssl: false,
      })
    )

    const pool = await TenantResolver.poolForOrganization('2f9c5d1e-0000-4000-8000-000000000001')

    expect(pool).toBe(fakePool)
    expect(TenantDbManager.getPool).toHaveBeenCalledWith(
      expect.objectContaining({ host: 'db.internal', database: 'org_acme', user: 'acme' })
    )
  })

  it('refuses an organisation that does not exist', async () => {
    masterDbMock.from.mockReturnValue(makeQueryChain(undefined))
    await expect(
      TenantResolver.poolForOrganization('2f9c5d1e-0000-4000-8000-000000000002')
    ).rejects.toBeInstanceOf(TenantResolutionError)
  })
})
