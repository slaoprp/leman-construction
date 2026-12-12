import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Users — global catalog table on master DB.
 *
 * A user is shared across organizations: they sign up once, then join one
 * or more orgs via `organization_users`. `default_organization_id` is a hint
 * picked by the webapp on login (which org to land in) — nullable until the
 * user creates or joins one.
 *
 * Password is stored hashed by Adonis Hash (scrypt by default — see
 * `config/hash.ts`). Adonis Auth's AuthFinder mixin handles verification.
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .uuid('id')
        .primary()
        .defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('email', 254).notNullable().unique()
      table.string('password', 255).notNullable()
      table.string('full_name', 120).nullable()
      table
        .uuid('default_organization_id')
        .nullable()
        .references('id')
        .inTable('organizations')
        .onDelete('SET NULL')
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').notNullable().defaultTo(this.now())
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
