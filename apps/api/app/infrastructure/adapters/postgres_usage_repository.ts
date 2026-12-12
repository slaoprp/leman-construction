import type { UsageRepositoryPort } from '#core/ports/usage.repository.port.js'

/** Sous-ensemble de `pg.Pool` requis : le pool que le résolveur de locataire lie. */
interface PgQueryable {
  query(text: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>
}

/**
 * Le métrage d'un locataire, écrit et lu dans SA base, en SQL.
 *
 * Remplace `LucidUsageRepository`, qui appelait `.table()` (Lucid) sur le
 * `pg.Pool` du locataire, insérait une colonne `organization_id` absente de
 * la table — une base par organisation, elle n'en a pas besoin — et lisait
 * `isOverage` sur un événement qui porte `is_overage`. Rien ne l'avait jamais
 * exécuté contre une vraie table.
 *
 * Les dates « du jour » viennent de `now`, injecté : un adaptateur a le droit
 * de lire l'horloge, mais un test doit pouvoir la fixer.
 */
export class PostgresUsageRepository implements UsageRepositoryPort {
  constructor(
    private readonly pool: PgQueryable,
    private readonly now: () => Date = () => new Date()
  ) {}

  async record(event: Parameters<UsageRepositoryPort['record']>[0]): Promise<void> {
    await this.pool.query(
      `INSERT INTO usage_events (metric, value, is_overage, source_id, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (metric, source_id) DO NOTHING`,
      [
        event.metric,
        event.value,
        event.isOverage ?? false,
        event.sourceId ?? null,
        event.timestamp ?? this.now(),
      ]
    )
  }

  async getMonthlyUsageTotal(metric: string, month: number, year: number): Promise<number> {
    return this.sum(
      `SELECT COALESCE(SUM(total_value), 0) AS total FROM usage_daily_summary
       WHERE metric = $1 AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3`,
      [metric, month, year]
    )
  }

  async getMonthlyOverageTotal(metric: string, month: number, year: number): Promise<number> {
    return this.sum(
      `SELECT COALESCE(SUM(overage_value), 0) AS total FROM usage_daily_summary
       WHERE metric = $1 AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3`,
      [metric, month, year]
    )
  }

  async getRawTotalForToday(metric: string): Promise<number> {
    return this.getSumForDate(metric, isoDate(this.now()))
  }

  async getSummaryTotalUntilYesterday(metric: string, month: number, year: number): Promise<number> {
    return this.sum(
      `SELECT COALESCE(SUM(total_value), 0) AS total FROM usage_daily_summary
       WHERE metric = $1 AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3
         AND date < $4`,
      [metric, month, year, isoDate(this.now())]
    )
  }

  async getSumForDate(metric: string, date: string): Promise<number> {
    const start = new Date(`${date}T00:00:00.000Z`)
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000)
    return this.sum(
      `SELECT COALESCE(SUM(value), 0) AS total FROM usage_events
       WHERE metric = $1 AND created_at >= $2 AND created_at < $3`,
      [metric, start, end]
    )
  }

  async upsertSummary(metric: string, date: string, total: number): Promise<void> {
    await this.pool.query(
      `INSERT INTO usage_daily_summary (metric, total_value, date, updated_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (metric, date) DO UPDATE SET total_value = EXCLUDED.total_value, updated_at = EXCLUDED.updated_at`,
      [metric, total, date, this.now()]
    )
  }

  private async sum(sql: string, params: unknown[]): Promise<number> {
    const { rows } = await this.pool.query(sql, params)
    return Number(rows[0]?.total ?? 0)
  }
}

/** `YYYY-MM-DD` en UTC — la base stocke en `timestamptz`, le jour se lit en UTC. */
function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}
