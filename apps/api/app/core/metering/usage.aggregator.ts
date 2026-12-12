import { UsageRepositoryPort } from '../ports/usage.repository.port.js'
import { LoggerPort } from '../ports/logger.port.js'

export class UsageAggregator {
  constructor(
    private repo: UsageRepositoryPort,
    private logger: LoggerPort
  ) {}

  /**
   * Aggregates usage events for a specific date and metric.
   */
  public async aggregate(metric: string, date: string): Promise<void> {
    try {
      const total = await this.repo.getSumForDate(metric, date)

      if (total > 0) {
        await this.repo.upsertSummary(metric, date, total)
      }

      this.logger.info(`[UsageAggregator] Aggregation complete`, { metric, date, total })
    } catch (err) {
      this.logger.error(`[UsageAggregator] Aggregation failed`, { err, metric, date })
    }
  }
}
