import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Adonis Auth v9 — access tokens table (guard `api`, DbAccessTokensProvider).
 *
 * Standard schema expected by `DbAccessTokensProvider.forModel(User)` :
 *   id, tokenable_id (= user id), type, name?, hash, abilities, created_at,
 *   updated_at, last_used_at, expires_at.
 *
 * cf. https://docs.adonisjs.com/guides/authentication/access-tokens-guard
 */
export default class extends BaseSchema {
  protected tableName = 'auth_access_tokens'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .uuid('id')
        .primary()
        .defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('tokenable_id')
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table.string('type').notNullable()
      table.string('name').nullable()
      table.string('hash').notNullable()
      table.text('abilities').notNullable()
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').notNullable().defaultTo(this.now())
      table.timestamp('last_used_at').nullable()
      table.timestamp('expires_at').nullable()

      table.index(['tokenable_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
