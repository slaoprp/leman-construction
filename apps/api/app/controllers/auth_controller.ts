import type { HttpContext } from '@adonisjs/core/http'
import { z } from 'zod'
import User from '#models/user.js'

/**
 * Auth controller — minimal MVP for the saas-blueprint kernel.
 *
 * Endpoints:
 *   POST /v1/auth/register  → creates a user, returns access token + user
 *   POST /v1/auth/login     → verifies credentials, returns token
 *   POST /v1/auth/logout    → revokes current Bearer token (auth required)
 *   GET  /v1/auth/me        → returns current user (auth required)
 *
 * Notes:
 *   - Zod for validation (consistent with the rest of saas-blueprint, no
 *     VineJS dependency).
 *   - User.create() receives the PLAIN password — `withAuthFinder`'s
 *     beforeSave hook hashes it once. Never hash here or login breaks.
 *   - Organisation creation, default_organization_id, and audit log are
 *     deferred to C3 session 2 (`POST /v1/organizations`).
 */

const registerSchema = z.object({
  email: z.string().email('invalid email'),
  password: z.string().min(8, 'password must be at least 8 chars'),
  fullName: z.string().min(1).max(120).optional(),
})

const loginSchema = z.object({
  email: z.string().email('invalid email'),
  password: z.string().min(1, 'password required'),
})

/**
 * Token TTL — 30 days. Long enough that mobile/desktop clients don't have
 * to re-authenticate weekly; short enough that revocation (via DELETE on
 * `auth_access_tokens`) is operationally meaningful. Adjust via env var
 * if you want a different policy globally.
 */
const TOKEN_TTL = '30 days'

export default class AuthController {
  public async register({ request, response }: HttpContext) {
    const parsed = registerSchema.safeParse(request.body())
    if (!parsed.success) {
      return response.badRequest({ error: 'invalid_input', errors: parsed.error.flatten() })
    }
    const { email, password, fullName } = parsed.data

    const user = await User.create({
      email,
      password,
      fullName: fullName ?? null,
    })

    const token = await User.accessTokens.create(user, ['*'], {
      name: 'register',
      expiresIn: TOKEN_TTL,
    })

    return response.created({
      token: {
        type: 'Bearer',
        value: token.value!.release(),
        expiresAt: token.expiresAt,
      },
      user: serializeUser(user),
    })
  }

  public async login({ request, response }: HttpContext) {
    const parsed = loginSchema.safeParse(request.body())
    if (!parsed.success) {
      return response.badRequest({ error: 'invalid_input', errors: parsed.error.flatten() })
    }
    const { email, password } = parsed.data

    const user = await User.verifyCredentials(email, password)

    const token = await User.accessTokens.create(user, ['*'], {
      name: 'login',
      expiresIn: TOKEN_TTL,
    })

    return response.ok({
      token: {
        type: 'Bearer',
        value: token.value!.release(),
        expiresAt: token.expiresAt,
      },
      user: serializeUser(user),
    })
  }

  public async logout({ auth, response }: HttpContext) {
    const user = auth.user!
    const currentToken = user.currentAccessToken
    if (currentToken) {
      await User.accessTokens.delete(user, currentToken.identifier)
    }
    return response.ok({ ok: true })
  }

  public async me({ auth, response }: HttpContext) {
    const user = auth.user!
    return response.ok({ user: serializeUser(user) })
  }
}

function serializeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    defaultOrganizationId: user.defaultOrganizationId,
  }
}
