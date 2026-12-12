export interface UsageRepositoryPort {
  record(event: {
    metric: string
    value: number
    isOverage?: boolean
    sourceId?: string
    timestamp?: Date
    organizationId?: string
  }): Promise<void>
  
  getMonthlyUsageTotal(metric: string, month: number, year: number): Promise<number>
  getMonthlyOverageTotal(metric: string, month: number, year: number): Promise<number>
  
  // For UsageReader logic (hybrid raw + summary)
  getRawTotalForToday(metric: string): Promise<number>
  getSummaryTotalUntilYesterday(metric: string, month: number, year: number): Promise<number>

  // For Aggregator
  getSumForDate(metric: string, date: string): Promise<number>
  upsertSummary(metric: string, date: string, total: number): Promise<void>
}
