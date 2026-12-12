import { UsageRepositoryPort } from '../ports/usage.repository.port.js'
import { ClockPort } from '../ports/clock.port.js'

export class UsageReader {
  constructor(
    private repo: UsageRepositoryPort,
    private clock: ClockPort
  ) {}

  /**
   * Calculates current monthly usage by summing:
   * 1. All historical daily summaries until yesterday
   * 2. All raw events from today
   */
  public async getCurrentMonthlyUsage(metric: string): Promise<number> {
    const month = this.clock.currentMonth()
    const year = this.clock.currentYear()

    const [pastTotal, todayTotal] = await Promise.all([
      this.repo.getSummaryTotalUntilYesterday(metric, month, year),
      this.repo.getRawTotalForToday(metric)
    ])

    return pastTotal + todayTotal
  }

  public async getMonthlyUsage(metric: string, month: number, year: number): Promise<number> {
    return this.repo.getMonthlyUsageTotal(metric, month, year)
  }

  public async getMonthlyOverage(metric: string, month: number, year: number): Promise<number> {
    return this.repo.getMonthlyOverageTotal(metric, month, year)
  }
}
