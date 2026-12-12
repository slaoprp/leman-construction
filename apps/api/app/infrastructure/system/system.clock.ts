import { DateTime } from 'luxon'
import { ClockPort } from '../../core/ports/clock.port.js'

export class SystemClock implements ClockPort {
  now(): Date {
    return DateTime.utc().toJSDate()
  }

  todayISO(): string {
    return DateTime.utc().toISODate()!
  }

  startOfMonthISO(): string {
    return DateTime.utc().startOf('month').toISODate()!
  }

  currentMonth(): number {
    return DateTime.utc().month
  }

  currentYear(): number {
    return DateTime.utc().year
  }
}
