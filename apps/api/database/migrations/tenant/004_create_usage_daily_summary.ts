import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'usage_daily_summary'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('metric').notNullable()
      table.bigInteger('total_value').notNullable()
      table.bigInteger('overage_value').notNullable().defaultTo(0)
      table.date('date').notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

      table.unique(['metric', 'date'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
