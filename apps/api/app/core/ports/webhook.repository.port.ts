export interface WebhookRepositoryPort {
  exists(externalId: string): Promise<boolean>
  logEvent(event: {
    externalId: string
    provider: string
    type: string
    payload: any
    status: 'pending' | 'processed' | 'failed'
  }): Promise<void>
  markAsProcessed(externalId: string): Promise<void>
}
