import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'usage_events'

  public async up() {
    // Prevent accidental updates to the financial ledger
    await this.db.rawQuery(`
      CREATE RULE prevent_update_usage_events AS
      ON UPDATE TO usage_events DO INSTEAD NOTHING;
    `).knexQuery

    await this.db.rawQuery(`
      CREATE RULE prevent_delete_usage_events AS
      ON DELETE TO usage_events DO INSTEAD NOTHING;
    `).knexQuery
  }

  public async down() {
    await this.db.rawQuery('DROP RULE prevent_update_usage_events ON usage_events').knexQuery
    await this.db.rawQuery('DROP RULE prevent_delete_usage_events ON usage_events').knexQuery
  }
}
