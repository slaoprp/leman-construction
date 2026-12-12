import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  public async up() {
    this.schema.alterTable('organizations', (table) => {
      table.string('stripe_customer_id').nullable().index()
      table.string('stripe_subscription_id').nullable().index()
      table.string('billing_status').nullable() // active, past_due, canceled
    })

    this.schema.createTable('webhook_events', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('external_id').notNullable().unique() // stripe event id
      table.string('provider').notNullable() // stripe
      table.string('type').notNullable() // customer.subscription.updated
      table.jsonb('payload').notNullable()
      table.string('status').notNullable().defaultTo('pending') // pending, processed, failed
      table.text('error').nullable()
      
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('processed_at').nullable()
    })
  }

  public async down() {
    this.schema.dropTable('webhook_events')
    this.schema.alterTable('organizations', (table) => {
      table.dropColumn('stripe_customer_id')
      table.dropColumn('stripe_subscription_id')
      table.dropColumn('billing_status')
    })
  }
}
