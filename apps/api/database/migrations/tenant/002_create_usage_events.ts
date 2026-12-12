import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'usage_events'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('metric').notNullable()
      table.bigInteger('value').notNullable().defaultTo(1)
      table.boolean('is_overage').notNullable().defaultTo(false)
      table.string('source_id').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())

      table.index(['metric', 'created_at'])
      table.unique(['metric', 'source_id'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
