export interface QuotaReservationPort {
  reserve(params: {
    tenantId: string
    metric: string
    amount: number
    limit: number
  }): Promise<{
    isAllowed: boolean
    remaining: number
  }>

  release?(params: {
    tenantId: string
    metric: string
    amount: number
  }): Promise<void>
}
