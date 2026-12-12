import { defineConfig } from '@adonisjs/auth'
import { tokensGuard, tokensUserProvider } from '@adonisjs/auth/access_tokens'
import type { InferAuthenticators } from '@adonisjs/auth/types'

/**
 * Auth — single `api` guard backed by access tokens (bearer in
 * `Authorization` header), stored in `auth_access_tokens`. Chosen over
 * sessions for cross-origin friendliness (webapp + future native fronts).
 *
 * The user provider points at `app/models/user.ts` which exposes
 * `User.accessTokens` (DbAccessTokensProvider).
 */
const authConfig = defineConfig({
  default: 'api',
  guards: {
    api: tokensGuard({
      provider: tokensUserProvider({
        tokens: 'accessTokens',
        model: () => import('#models/user.js'),
      }),
    }),
  },
})

export default authConfig

/**
 * Type-safe access to the configured guards through `ctx.auth.use('api')`.
 */
declare module '@adonisjs/auth/types' {
  interface Authenticators extends InferAuthenticators<typeof authConfig> {}
}
