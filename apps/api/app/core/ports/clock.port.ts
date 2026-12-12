export interface ClockPort {
  /**
   * Returns the current JS Date object.
   */
  now(): Date

  /**
   * Returns today's date in YYYY-MM-DD format based on UTC.
   */
  todayISO(): string

  /**
   * Returns the first day of the current month in YYYY-MM-DD format based on UTC.
   */
  startOfMonthISO(): string

  /**
   * Returns the current month as a number (1-12).
   */
  currentMonth(): number

  /**
   * Returns the current year as a number (YYYY).
   */
  currentYear(): number
}
