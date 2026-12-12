import router from '@adonisjs/core/services/router'
import server from '@adonisjs/core/services/server'

/**
 * Global middlewares — applied to every HTTP request before the route handler.
 *
 * `initialize_auth_middleware` is required for `ctx.auth.*` to be defined on
 * every request, even routes that don't require authentication (e.g. public
 * routes still call `ctx.auth.user` defensively).
 */
server.use([
  () => import('#middleware/container_middleware.js'),
  () => import('@adonisjs/cors/cors_middleware'),
  () => import('@adonisjs/core/bodyparser_middleware'),
  () => import('@adonisjs/auth/initialize_auth_middleware'),
])

/**
 * Named middlewares — referenced explicitly in routes.ts via
 * `middleware.auth()` etc.
 */
export const middleware = router.named({
  auth: () => import('#middleware/auth_middleware.js'),
})
