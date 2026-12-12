import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Le journal d'usage reste immuable — mais il le DIT, et il accepte
 * `INSERT … ON CONFLICT`.
 *
 * La migration 003 posait deux `RULE … DO INSTEAD NOTHING`. Deux défauts,
 * mesurés le 2026-10-18 sur une vraie base (pg-mem ignore les règles) :
 *   - Postgres refuse `INSERT … ON CONFLICT` sur une table qui porte des
 *     règles : AUCUN événement d'usage ne s'enregistrait, la déduplication
 *     par `(metric, source_id)` en dépend ;
 *   - une modification ou une suppression était avalée en silence, ce qui
 *     se lit comme un succès.
 * Un déclencheur lève une erreur à la place : l'immuabilité tient, et elle
 * se voit.
 */
export default class extends BaseSchema {
  public async up() {
    await this.db.rawQuery('DROP RULE IF EXISTS prevent_update_usage_events ON usage_events').knexQuery
    await this.db.rawQuery('DROP RULE IF EXISTS prevent_delete_usage_events ON usage_events').knexQuery
    await this.db.rawQuery(`
      CREATE OR REPLACE FUNCTION usage_events_are_immutable() RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'usage_events is an append-only ledger: % refused', TG_OP;
      END;
      $$ LANGUAGE plpgsql;
    `).knexQuery
    await this.db.rawQuery(`
      CREATE TRIGGER usage_events_immutable
      BEFORE UPDATE OR DELETE ON usage_events
      FOR EACH ROW EXECUTE FUNCTION usage_events_are_immutable();
    `).knexQuery
  }

  public async down() {
    await this.db.rawQuery('DROP TRIGGER IF EXISTS usage_events_immutable ON usage_events').knexQuery
    await this.db.rawQuery('DROP FUNCTION IF EXISTS usage_events_are_immutable()').knexQuery
    await this.db.rawQuery(`
      CREATE RULE prevent_update_usage_events AS ON UPDATE TO usage_events DO INSTEAD NOTHING;
    `).knexQuery
    await this.db.rawQuery(`
      CREATE RULE prevent_delete_usage_events AS ON DELETE TO usage_events DO INSTEAD NOTHING;
    `).knexQuery
  }
}
