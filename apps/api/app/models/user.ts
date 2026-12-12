import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'

/**
 * User — global catalog (master DB).
 *
 * Shared across organizations: a user signs up once, then joins one or more
 * orgs via `organization_users`. Adonis Auth provides credentials lookup
 * (email + password) through the `withAuthFinder` mixin, and access tokens
 * for the `api` guard via `DbAccessTokensProvider.forModel(User)`.
 *
 * Password is hashed by `hash` (scrypt by default — see `config/hash.ts`).
 */
const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare fullName: string | null

  @column()
  declare defaultOrganizationId: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  /**
   * Bridge to the `api` guard's token provider. Adonis Auth uses this static
   * property to issue / verify / revoke tokens against `auth_access_tokens`.
   */
  static accessTokens = DbAccessTokensProvider.forModel(User)
}
