import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Audit logs — master DB.
 *
 * Schema aligned with `DbAuditAdapter` (writes via Knex `db.table('audit_logs')`):
 *   tenant_id : nullable for events not yet bound to a tenant (e.g. user
 *               registration before org creation) — but most events carry one.
 *   type      : free-form string (`organization.created`, `user.registered`, ...).
 *   payload   : jsonb for arbitrary structured context.
 *   actor_user_id : optional FK to users for attribution.
 *
 * Indexed on (tenant_id, created_at) for the common "audit feed per tenant"
 * query.
 */
export default class extends BaseSchema {
  protected tableName = 'audit_logs'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .uuid('id')
        .primary()
        .defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('tenant_id')
        .nullable()
        .references('id')
        .inTable('organizations')
        .onDelete('CASCADE')
      table
        .uuid('actor_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table.string('type', 100).notNullable()
      table.jsonb('payload').notNullable().defaultTo('{}')
      table.timestamp('created_at').notNullable().defaultTo(this.now())

      table.index(['tenant_id', 'created_at'])
      table.index(['type'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
