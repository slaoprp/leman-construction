import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Recipes — tenant DB table for the demo-recipe-manager module.
 *
 * Removed by `pnpm strip:demo` along with the rest of the module
 * (see `.blueprint-demo.yaml`).
 *
 * Lives in the TENANT database, not master — one recipes table per tenant.
 * `created_by` is the user id from the master `users` table; we don't enforce
 * a FK across DBs (it would be invalid).
 */
export default class extends BaseSchema {
  protected tableName = 'recipes'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .uuid('id')
        .primary()
        .defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('title', 200).notNullable()
      table.integer('prep_time_minutes').nullable()
      table.string('photo_url', 500).nullable()
      table.jsonb('ingredients').notNullable().defaultTo('[]')
      table.jsonb('steps').notNullable().defaultTo('[]')
      table.uuid('created_by').notNullable()
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').notNullable().defaultTo(this.now())

      table.index(['created_by'])
      table.index(['created_at'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
