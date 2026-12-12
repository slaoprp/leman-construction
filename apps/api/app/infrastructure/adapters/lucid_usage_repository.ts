import { UsageRepositoryPort } from '#core/ports/usage.repository.port.js'
import db from '#infrastructure/master_db.js'
import { DateTime } from 'luxon'

export class LucidUsageRepository implements UsageRepositoryPort {
  constructor(private tenantDb?: any) {}

  private get db() {
    return this.tenantDb || db
  }

  public async record(event: any): Promise<void> {
    await this.db.table('usage_events')
      .insert({
        metric: event.metric,
        value: event.value,
        is_overage: event.isOverage || false,
        source_id: event.sourceId || null,
        created_at: event.timestamp || new Date(),
        organization_id: event.organizationId
      })
      .onConflict(['metric', 'source_id'])
      .ignore()
  }

  public async getMonthlyUsageTotal(metric: string, month: number, year: number): Promise<number> {
    const result = await this.db
      .from('usage_daily_summary')
      .where('metric', metric)
      .whereRaw('EXTRACT(MONTH FROM date) = ?', [month])
      .whereRaw('EXTRACT(YEAR FROM date) = ?', [year])
      .sum('total_value as total')
      .first()

    return result ? parseInt(result.total || '0') : 0
  }

  public async getMonthlyOverageTotal(metric: string, month: number, year: number): Promise<number> {
    const result = await this.db
      .from('usage_daily_summary')
      .where('metric', metric)
      .whereRaw('EXTRACT(MONTH FROM date) = ?', [month])
      .whereRaw('EXTRACT(YEAR FROM date) = ?', [year])
      .sum('overage_value as total')
      .first()

    return result ? parseInt(result.total || '0') : 0
  }

  public async getRawTotalForToday(metric: string): Promise<number> {
    const today = DateTime.now().toISODate()
    const result = await this.db
      .from('usage_events')
      .where('metric', metric)
      .whereRaw('date(created_at) = ?', [today])
      .sum('value as total')
      .first()

    return result ? parseInt(result.total || '0') : 0
  }

  public async getSummaryTotalUntilYesterday(metric: string, month: number, year: number): Promise<number> {
    const today = DateTime.now().toISODate()
    const result = await this.db
      .from('usage_daily_summary')
      .where('metric', metric)
      .whereRaw('EXTRACT(MONTH FROM date) = ?', [month])
      .whereRaw('EXTRACT(YEAR FROM date) = ?', [year])
      .where('date', '<', today!)
      .sum('total_value as total')
      .first()

    return result ? parseInt(result.total || '0') : 0
  }

  public async getSumForDate(metric: string, date: string): Promise<number> {
    const result = await this.db
      .from('usage_events')
      .where('metric', metric)
      .whereRaw('DATE(created_at) = ?', [date])
      .sum('value as total')
      .first()

    return result ? parseInt(result.total || '0') : 0
  }

  public async upsertSummary(metric: string, date: string, total: number): Promise<void> {
    await this.db
      .table('usage_daily_summary')
      .insert({
        metric,
        total_value: total,
        date,
        updated_at: new Date()
      })
      .onConflict(['metric', 'date'])
      .merge({
        total_value: total,
        updated_at: new Date()
      })
  }
}
