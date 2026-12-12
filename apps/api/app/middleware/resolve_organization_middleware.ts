import type { HttpContext } from '@adonisjs/core/http'
import {
  TenantResolver,
  TenantResolutionError,
} from '../infrastructure/tenant_resolver.js'

/**
 * Resolve the tenant from the authenticated user + `X-Org-Id` header.
 *
 * Must run AFTER `middleware.auth()` so `ctx.auth.user` is populated.
 * Maps `TenantResolutionError` to clean HTTP responses (no generic 500).
 */
export default class ResolveOrganizationMiddleware {
  public async handle(ctx: HttpContext, next: () => Promise<void>) {
    const resolver = new TenantResolver()
    try {
      await resolver.resolve(ctx)
    } catch (err) {
      if (err instanceof TenantResolutionError) {
        return ctx.response.status(err.status).send({ error: err.message })
      }
      throw err
    }
    await next()
  }
}
