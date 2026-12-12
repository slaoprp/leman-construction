import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'organizations'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('name').notNullable()
      table.string('slug').notNullable().unique()
      table.uuid('plan_id').nullable().references('id').inTable('plans').onDelete('SET NULL')
      
      // Multi-provider components
      table.string('db_provider', 50).notNullable().defaultTo('neon')
      table.string('db_region', 50).nullable()
      table.string('db_cluster', 100).nullable()
      table.string('db_host', 255).nullable()
      table.integer('db_port').nullable()
      table.string('db_name', 100).notNullable()
      table.string('db_username', 100).nullable()
      table.boolean('db_ssl').defaultTo(true)

      // Monitoring & Migration
      table.timestamp('last_migration_at').nullable()
      table.string('migration_status', 50).nullable()
      table.string('connection_health', 50).nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
