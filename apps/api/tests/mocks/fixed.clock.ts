import { ClockPort } from '#core/ports/clock.port'

export class FixedClock implements ClockPort {
  constructor(private fixedDateISO: string) {}

  now(): Date {
    return new Date(this.fixedDateISO)
  }

  todayISO(): string {
    return this.fixedDateISO.split('T')[0]
  }

  startOfMonthISO(): string {
    const date = new Date(this.fixedDateISO)
    const year = date.getUTCFullYear()
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    return `${year}-${month}-01`
  }

  currentMonth(): number {
    return new Date(this.fixedDateISO).getUTCMonth() + 1
  }

  currentYear(): number {
    return new Date(this.fixedDateISO).getUTCFullYear()
  }
}
