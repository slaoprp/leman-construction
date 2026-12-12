import { WebhookRepositoryPort } from '#core/ports/webhook.repository.port.js'
import db from '#infrastructure/master_db.js'

export class LucidWebhookRepository implements WebhookRepositoryPort {
  public async exists(externalId: string): Promise<boolean> {
    const res = await db.from('webhook_events').where('external_id', externalId).first()
    return !!res
  }

  public async logEvent(event: any): Promise<void> {
    await db.table('webhook_events').insert({
      external_id: event.externalId,
      provider: event.provider,
      type: event.type,
      payload: JSON.stringify(event.payload),
      status: event.status
    })
  }

  public async markAsProcessed(externalId: string): Promise<void> {
    await db.from('webhook_events')
      .where('external_id', externalId)
      .update({ status: 'processed', processed_at: new Date() })
  }
}
