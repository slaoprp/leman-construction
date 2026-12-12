import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * AuthController — isolation tests (HttpContext mocked, User model mocked).
 *
 * Same pattern as `metrics_controller.test.ts`:
 * unit-level behaviour assertions on validation + happy path + delegation
 * to the User model. Real DB interactions (User.create, accessTokens.create,
 * verifyCredentials) are deferred to a full-stack E2E suite (ADR 0007).
 *
 * Lives in `tests/controllers/` — NOT in `tests/core/`, so it's outside
 * `pnpm test:unit` (which is the pre-commit suite, backend core only).
 * Run with `pnpm --filter @saas-blueprint/api exec vitest run tests/controllers`.
 */

// Mock the User model BEFORE importing the controller so `#models/user`
// resolves to our stub during the test run.
vi.mock('#models/user', () => {
  const create = vi.fn()
  const verifyCredentials = vi.fn()
  const accessTokensCreate = vi.fn()
  const accessTokensDelete = vi.fn()
  return {
    default: class User {
      static create = create
      static verifyCredentials = verifyCredentials
      static accessTokens = {
        create: accessTokensCreate,
        delete: accessTokensDelete,
      }
    },
  }
})

const { default: AuthController } = await import('#controllers/auth_controller')
const { default: User } = await import('#models/user')

function makeCtx(over: {
  body?: unknown
  user?: { id: string; email: string; fullName: string | null; defaultOrganizationId: string | null; currentAccessToken?: { identifier: string } | null }
} = {}) {
  const response = {
    ok: vi.fn((p: unknown) => ({ status: 200, body: p })),
    created: vi.fn((p: unknown) => ({ status: 201, body: p })),
    badRequest: vi.fn((p: unknown) => ({ status: 400, body: p })),
  }
  return {
    request: { body: () => over.body ?? {} },
    response,
    auth: { user: over.user ?? null },
  } as any
}

function fakeUser(over: Partial<{
  id: string
  email: string
  fullName: string | null
  defaultOrganizationId: string | null
  currentAccessToken: { identifier: string } | null
}> = {}) {
  return {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'alice@example.com',
    fullName: 'Alice',
    defaultOrganizationId: null,
    currentAccessToken: { identifier: 'tok-xyz' },
    ...over,
  }
}

function fakeToken() {
  return {
    value: { release: () => 'opaque-bearer-value' },
    expiresAt: new Date('2099-01-01T00:00:00.000Z'),
  }
}

describe('AuthController.register', () => {
  let controller: InstanceType<typeof AuthController>

  beforeEach(() => {
    vi.clearAllMocks()
    controller = new AuthController()
  })

  it('returns 400 when email is missing', async () => {
    const ctx = makeCtx({ body: { password: 'longenough' } })
    await controller.register(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalled()
  })

  it('returns 400 when password is too short', async () => {
    const ctx = makeCtx({
      body: { email: 'a@b.c', password: 'short' },
    })
    await controller.register(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalled()
  })

  it('creates user with plain password (mixin hashes), issues token', async () => {
    const user = fakeUser()
    ;(User.create as ReturnType<typeof vi.fn>).mockResolvedValue(user)
    ;(User.accessTokens.create as ReturnType<typeof vi.fn>).mockResolvedValue(
      fakeToken()
    )

    const ctx = makeCtx({
      body: {
        email: 'alice@example.com',
        password: 'longenough',
        fullName: 'Alice',
      },
    })
    await controller.register(ctx)

    expect(User.create).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'longenough',
      fullName: 'Alice',
    })
    expect(User.accessTokens.create).toHaveBeenCalledWith(user, ['*'], {
      name: 'register',
      expiresIn: '30 days',
    })
    expect(ctx.response.created).toHaveBeenCalled()
    const payload = ctx.response.created.mock.calls[0][0]
    expect(payload.token.type).toBe('Bearer')
    expect(payload.token.value).toBe('opaque-bearer-value')
    expect(payload.user.email).toBe('alice@example.com')
    expect(payload.user.fullName).toBe('Alice')
  })
})

describe('AuthController.login', () => {
  let controller: InstanceType<typeof AuthController>

  beforeEach(() => {
    vi.clearAllMocks()
    controller = new AuthController()
  })

  it('returns 400 on invalid email', async () => {
    const ctx = makeCtx({ body: { email: 'not-an-email', password: 'x' } })
    await controller.login(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalled()
  })

  it('verifies credentials and returns token on success', async () => {
    const user = fakeUser()
    ;(
      User.verifyCredentials as ReturnType<typeof vi.fn>
    ).mockResolvedValue(user)
    ;(User.accessTokens.create as ReturnType<typeof vi.fn>).mockResolvedValue(
      fakeToken()
    )

    const ctx = makeCtx({
      body: { email: 'alice@example.com', password: 'longenough' },
    })
    await controller.login(ctx)

    expect(User.verifyCredentials).toHaveBeenCalledWith(
      'alice@example.com',
      'longenough'
    )
    expect(ctx.response.ok).toHaveBeenCalled()
    const payload = ctx.response.ok.mock.calls[0][0]
    expect(payload.token.value).toBe('opaque-bearer-value')
    expect(payload.user.id).toBe(user.id)
  })

  it('propagates E_INVALID_CREDENTIALS thrown by the mixin', async () => {
    const err = new Error('E_INVALID_CREDENTIALS') as Error & { code?: string }
    err.code = 'E_INVALID_CREDENTIALS'
    ;(
      User.verifyCredentials as ReturnType<typeof vi.fn>
    ).mockRejectedValue(err)

    const ctx = makeCtx({
      body: { email: 'alice@example.com', password: 'wrongpassword' },
    })
    await expect(controller.login(ctx)).rejects.toThrow('E_INVALID_CREDENTIALS')
  })
})

describe('AuthController.logout', () => {
  let controller: InstanceType<typeof AuthController>

  beforeEach(() => {
    vi.clearAllMocks()
    controller = new AuthController()
  })

  it('deletes the current access token and returns ok', async () => {
    const user = fakeUser()
    const ctx = makeCtx({ user })
    await controller.logout(ctx)

    expect(User.accessTokens.delete).toHaveBeenCalledWith(user, 'tok-xyz')
    expect(ctx.response.ok).toHaveBeenCalledWith({ ok: true })
  })

  it('still returns ok when no current token (best-effort)', async () => {
    const user = fakeUser({ currentAccessToken: null })
    const ctx = makeCtx({ user })
    await controller.logout(ctx)

    expect(User.accessTokens.delete).not.toHaveBeenCalled()
    expect(ctx.response.ok).toHaveBeenCalledWith({ ok: true })
  })
})

describe('AuthController.me', () => {
  let controller: InstanceType<typeof AuthController>

  beforeEach(() => {
    vi.clearAllMocks()
    controller = new AuthController()
  })

  it('returns the serialized authenticated user', async () => {
    const user = fakeUser({
      fullName: 'Bob',
      defaultOrganizationId: 'org-1',
    })
    const ctx = makeCtx({ user })
    await controller.me(ctx)

    expect(ctx.response.ok).toHaveBeenCalled()
    const payload = ctx.response.ok.mock.calls[0][0]
    expect(payload.user).toEqual({
      id: user.id,
      email: user.email,
      fullName: 'Bob',
      defaultOrganizationId: 'org-1',
    })
  })
})
