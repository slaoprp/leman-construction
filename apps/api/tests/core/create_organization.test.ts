import { describe, it, expect, vi } from 'vitest'
import { createOrganization } from '#core/organizations/create_organization'
import type { OrganizationRepositoryPort } from '#core/ports/organization.repository.port'
import type { AuditPort } from '#core/observability/audit.port'
import type { Organization } from '#core/organizations/organization.types'

function makeOrg(over: Partial<Organization> = {}): Organization {
  return {
    id: 'org-1',
    name: 'Acme',
    slug: 'acme',
    planId: null,
    dbProvider: 'neon',
    dbName: 'tenant_acme',
    dbHost: null,
    createdAt: new Date('2026-06-19T00:00:00.000Z'),
    ...over,
  }
}

function makeRepo(over: Partial<OrganizationRepositoryPort> = {}): OrganizationRepositoryPort {
  return {
    create: vi.fn(),
    listByUserId: vi.fn(),
    slugExists: vi.fn(),
    updatePlan: vi.fn(),
    getPlanByName: vi.fn(),
    ...over,
  }
}

function makeAudit(): AuditPort & { log: ReturnType<typeof vi.fn> } {
  return { log: vi.fn().mockResolvedValue(undefined) }
}

describe('createOrganization', () => {
  it('rejects an invalid slug', async () => {
    const repo = makeRepo()
    const audit = makeAudit()
    const outcome = await createOrganization(
      { name: 'X', slug: 'INVALID UPPER', ownerUserId: 'u1' },
      { orgRepo: repo, audit }
    )
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) expect(outcome.error.code).toBe('invalid_slug')
    expect(repo.create).not.toHaveBeenCalled()
  })

  it('rejects when slug is already taken', async () => {
    const repo = makeRepo({ slugExists: vi.fn().mockResolvedValue(true) })
    const audit = makeAudit()
    const outcome = await createOrganization(
      { name: 'X', slug: 'acme', ownerUserId: 'u1' },
      { orgRepo: repo, audit }
    )
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) expect(outcome.error.code).toBe('slug_taken')
    expect(repo.create).not.toHaveBeenCalled()
  })

  it('creates the org and emits an audit event on success', async () => {
    const created = makeOrg()
    const repo = makeRepo({
      slugExists: vi.fn().mockResolvedValue(false),
      create: vi.fn().mockResolvedValue(created),
    })
    const audit = makeAudit()
    const outcome = await createOrganization(
      { name: 'Acme', slug: 'acme', ownerUserId: 'u1' },
      { orgRepo: repo, audit }
    )

    expect(outcome.ok).toBe(true)
    if (outcome.ok) expect(outcome.organization).toEqual(created)
    expect(repo.create).toHaveBeenCalledWith({
      name: 'Acme',
      slug: 'acme',
      ownerUserId: 'u1',
      dbName: 'tenant_acme',
    })
    expect(audit.log).toHaveBeenCalledWith({
      tenantId: created.id,
      actorUserId: 'u1',
      type: 'organization.created',
      payload: { name: 'Acme', slug: 'acme' },
    })
  })

  it('derives a postgres-safe dbName from the slug', async () => {
    const created = makeOrg({ dbName: 'tenant_team_alpha' })
    const repo = makeRepo({
      slugExists: vi.fn().mockResolvedValue(false),
      create: vi.fn().mockResolvedValue(created),
    })
    await createOrganization(
      { name: 'Team Alpha', slug: 'team-alpha', ownerUserId: 'u1' },
      { orgRepo: repo, audit: makeAudit() }
    )
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ dbName: 'tenant_team_alpha' })
    )
  })

  it('does NOT roll back the org if audit log fails (best-effort)', async () => {
    const created = makeOrg()
    const repo = makeRepo({
      slugExists: vi.fn().mockResolvedValue(false),
      create: vi.fn().mockResolvedValue(created),
    })
    const audit: AuditPort = {
      log: vi.fn().mockRejectedValue(new Error('db down')),
    }
    const outcome = await createOrganization(
      { name: 'Acme', slug: 'acme', ownerUserId: 'u1' },
      { orgRepo: repo, audit }
    )
    expect(outcome.ok).toBe(true)
    expect(repo.create).toHaveBeenCalled()
  })
})
