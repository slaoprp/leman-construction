import { describe, it, expect } from 'vitest'
import { newDb } from 'pg-mem'
import { PostgresUsageRepository } from '../../app/infrastructure/adapters/postgres_usage_repository.js'

/**
 * Le métrage d'un locataire, sur SA base (un `pg.Pool`, comme le fournit le
 * résolveur de locataire).
 *
 * L'adaptateur précédent (`LucidUsageRepository`) appelait `.table()` — une
 * méthode Lucid — sur ce pool, insérait une colonne `organization_id` que la
 * table n'a pas, et lisait `isOverage` alors que l'événement porte
 * `is_overage` : aucun enregistrement n'aboutissait, et aucun dépassement
 * n'aurait été marqué.
 */
const SCHEMA = `
  CREATE TABLE usage_events (
    id SERIAL PRIMARY KEY,
    metric TEXT NOT NULL,
    value BIGINT NOT NULL DEFAULT 1,
    is_overage BOOLEAN NOT NULL DEFAULT false,
    source_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (metric, source_id)
  );
  CREATE TABLE usage_daily_summary (
    id SERIAL PRIMARY KEY,
    metric TEXT NOT NULL,
    total_value BIGINT NOT NULL,
    overage_value BIGINT NOT NULL DEFAULT 0,
    date DATE NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (metric, date)
  );
`

const TODAY = new Date('2026-10-18T10:00:00Z')

function freshRepo() {
  const db = newDb()
  db.public.none(SCHEMA)
  const pg = db.adapters.createPg()
  const pool = new pg.Pool()
  return { repo: new PostgresUsageRepository(pool, () => TODAY), pool }
}

describe('PostgresUsageRepository', () => {
  it('records an event, overage included, and ignores a replayed source', async () => {
    const { repo, pool } = freshRepo()
    await repo.record({ metric: 'api_request', value: 1, isOverage: true, sourceId: 'req-1', timestamp: TODAY })
    await repo.record({ metric: 'api_request', value: 1, isOverage: true, sourceId: 'req-1', timestamp: TODAY })

    const { rows } = await pool.query('SELECT metric, value, is_overage, source_id FROM usage_events')
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ metric: 'api_request', is_overage: true, source_id: 'req-1' })
  })

  it("sums today's raw events for a metric", async () => {
    const { repo } = freshRepo()
    await repo.record({ metric: 'pdf_generated', value: 2, sourceId: 'a', timestamp: TODAY })
    await repo.record({ metric: 'pdf_generated', value: 3, sourceId: 'b', timestamp: TODAY })
    await repo.record({ metric: 'pdf_generated', value: 7, sourceId: 'c', timestamp: new Date('2026-10-17T10:00:00Z') })
    await repo.record({ metric: 'api_request', value: 100, sourceId: 'd', timestamp: TODAY })

    expect(await repo.getRawTotalForToday('pdf_generated')).toBe(5)
    expect(await repo.getSumForDate('pdf_generated', '2026-10-17')).toBe(7)
  })

  it('upserts a daily summary and reads monthly totals from it', async () => {
    const { repo } = freshRepo()
    await repo.upsertSummary('api_request', '2026-10-01', 10)
    await repo.upsertSummary('api_request', '2026-10-01', 12)
    await repo.upsertSummary('api_request', '2026-10-18', 5)
    await repo.upsertSummary('api_request', '2026-09-30', 99)

    expect(await repo.getMonthlyUsageTotal('api_request', 10, 2026)).toBe(17)
    expect(await repo.getSummaryTotalUntilYesterday('api_request', 10, 2026)).toBe(12)
    expect(await repo.getMonthlyOverageTotal('api_request', 10, 2026)).toBe(0)
  })
})
