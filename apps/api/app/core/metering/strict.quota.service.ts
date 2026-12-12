import { QuotaReservationPort } from '../ports/quota.reservation.port.js'

export class StrictQuotaService {
  constructor(
    private reservation: QuotaReservationPort
  ) {}

  /**
   * High-integrity quota consumption.
   * Atomically reserves the amount against a limit.
   */
  async consume(params: {
    tenantId: string
    metric: string
    amount: number
    limit: number | null
  }) {
    if (params.limit === null) {
      return { 
        isAllowed: true, 
        remaining: Infinity 
      }
    }

    const result = await this.reservation.reserve({
      tenantId: params.tenantId,
      metric: params.metric,
      amount: params.amount,
      limit: params.limit,
    })

    return result
  }
}
