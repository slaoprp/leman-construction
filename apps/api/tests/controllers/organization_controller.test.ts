import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * OrganizationController — isolation tests.
 *
 * Same pattern as `auth_controller.test.ts`: mock the Lucid-backed default
 * factories BEFORE importing the controller so we don't pull in
 * `@adonisjs/lucid/services/db` (which crashes outside an Adonis boot).
 *
 * Ports are injected via the controller constructor in production code, so
 * tests pass concrete in-memory stubs and assert delegation + HTTP shape.
 */

vi.mock('#infrastructure/adapters/lucid_organization_repository', () => ({
  LucidOrganizationRepository: class {},
}))
vi.mock('#infrastructure/observability/db.audit.adapter', () => ({
  DbAuditAdapter: class {},
}))

const { default: OrganizationController } = await import(
  '#controllers/organization_controller'
)
import type { OrganizationRepositoryPort } from '#core/ports/organization.repository.port'
import type { AuditPort } from '#core/observability/audit.port'

function makeCtx(over: { body?: unknown; userId?: string } = {}) {
  const response = {
    ok: vi.fn((p: unknown) => ({ status: 200, body: p })),
    created: vi.fn((p: unknown) => ({ status: 201, body: p })),
    badRequest: vi.fn((p: unknown) => ({ status: 400, body: p })),
    conflict: vi.fn((p: unknown) => ({ status: 409, body: p })),
  }
  return {
    request: { body: () => over.body ?? {} },
    response,
    auth: { user: { id: over.userId ?? 'user-1' } },
  } as any
}

function makeRepo(): OrganizationRepositoryPort {
  return {
    create: vi.fn(),
    listByUserId: vi.fn(),
    slugExists: vi.fn().mockResolvedValue(false),
    updatePlan: vi.fn(),
    getPlanByName: vi.fn(),
  }
}

function makeAudit(): AuditPort {
  return { log: vi.fn().mockResolvedValue(undefined) }
}

describe('OrganizationController.create', () => {
  let repo: OrganizationRepositoryPort
  let audit: AuditPort
  let controller: InstanceType<typeof OrganizationController>

  beforeEach(() => {
    repo = makeRepo()
    audit = makeAudit()
    controller = new OrganizationController(
      () => repo,
      () => audit
    )
  })

  it('returns 400 when name is missing', async () => {
    const ctx = makeCtx({ body: { slug: 'acme' } })
    await controller.create(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalled()
  })

  it('returns 400 when slug is invalid (uppercase)', async () => {
    const ctx = makeCtx({ body: { name: 'X', slug: 'NOT_OK' } })
    await controller.create(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalledWith({
      error: 'invalid_slug',
    })
  })

  it('returns 409 when slug is already taken', async () => {
    ;(repo.slugExists as ReturnType<typeof vi.fn>).mockResolvedValue(true)
    const ctx = makeCtx({ body: { name: 'X', slug: 'acme' } })
    await controller.create(ctx)
    expect(ctx.response.conflict).toHaveBeenCalledWith({
      error: 'slug_taken',
    })
  })

  it('creates the org with the authenticated user as owner and returns 201', async () => {
    const org = {
      id: 'org-1',
      name: 'Acme',
      slug: 'acme',
      planId: null,
      dbProvider: 'neon',
      dbName: 'tenant_acme',
      dbHost: null,
      createdAt: new Date(),
    }
    ;(repo.create as ReturnType<typeof vi.fn>).mockResolvedValue(org)

    const ctx = makeCtx({
      body: { name: 'Acme', slug: 'acme' },
      userId: 'user-42',
    })
    await controller.create(ctx)

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Acme',
        slug: 'acme',
        ownerUserId: 'user-42',
      })
    )
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'organization.created' })
    )
    expect(ctx.response.created).toHaveBeenCalledWith({ organization: org })
  })

  it('lowercases the slug before checking and creating', async () => {
    const org = {
      id: 'org-1',
      name: 'X',
      slug: 'acme',
      planId: null,
      dbProvider: 'neon',
      dbName: 'tenant_acme',
      dbHost: null,
      createdAt: new Date(),
    }
    ;(repo.create as ReturnType<typeof vi.fn>).mockResolvedValue(org)
    const ctx = makeCtx({ body: { name: 'X', slug: 'Acme' } })
    await controller.create(ctx)
    expect(repo.slugExists).toHaveBeenCalledWith('acme')
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'acme' })
    )
  })
})

describe('OrganizationController.listMine', () => {
  it('returns the user organizations from the repo', async () => {
    const repo = makeRepo()
    ;(repo.listByUserId as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: 'o1',
        name: 'Acme',
        slug: 'acme',
        planId: null,
        dbProvider: 'neon',
        dbName: 'tenant_acme',
        dbHost: null,
        createdAt: new Date(),
        role: 'owner',
      },
    ])
    const controller = new OrganizationController(
      () => repo,
      () => makeAudit()
    )
    const ctx = makeCtx({ userId: 'user-7' })
    await controller.listMine(ctx)

    expect(repo.listByUserId).toHaveBeenCalledWith('user-7')
    expect(ctx.response.ok).toHaveBeenCalled()
    const payload = ctx.response.ok.mock.calls[0][0]
    expect(payload.organizations).toHaveLength(1)
    expect(payload.organizations[0].slug).toBe('acme')
  })
})
