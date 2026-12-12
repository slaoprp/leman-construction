import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Performance index for auth_access_tokens.
 *
 * Adonis Auth verifies a bearer token by querying `WHERE hash = $1` on
 * `auth_access_tokens`. The initial migration (`004_*`) only indexed
 * `tokenable_id`, which is wrong for the hot lookup. This adds the
 * `hash` index so token verification stays O(log n) at scale (millions
 * of tokens).
 *
 * Also indexes `expires_at` to make the periodic "delete expired tokens"
 * cleanup cheap.
 */
export default class extends BaseSchema {
  protected tableName = 'auth_access_tokens'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.index(['hash'])
      table.index(['expires_at'])
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['hash'])
      table.dropIndex(['expires_at'])
    })
  }
}
