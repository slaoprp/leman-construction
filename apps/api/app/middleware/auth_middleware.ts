import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'

/**
 * Auth middleware — protects routes that require a valid access token.
 *
 * Uses AdonisJS @adonisjs/auth with the `api` guard (bearer token in the
 * `Authorization` header). On success, populates `ctx.auth.user`. On
 * failure, throws E_UNAUTHORIZED (401).
 */
export default class AuthMiddleware {
  redirectTo = '/auth/login'

  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: { guards?: (keyof Authenticators)[] } = {}
  ) {
    await ctx.auth.authenticateUsing(options.guards, {
      loginRoute: this.redirectTo,
    })
    return next()
  }
}
