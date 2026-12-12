import { BillingPort } from '../ports/billing.port.js'
import { WebhookRepositoryPort } from '../ports/webhook.repository.port.js'
import { OrganizationRepositoryPort } from '../ports/organization.repository.port.js'
import { TransactionPort } from '../ports/transaction.port.js'
import { LoggerPort } from '../ports/logger.port.js'

export class BillingService {
  constructor(
    private billingPort: BillingPort,
    private webhookRepo: WebhookRepositoryPort,
    private orgRepo: OrganizationRepositoryPort,
    private logger: LoggerPort,
    private transaction: TransactionPort
  ) {}

  public async handleWebhook(payload: any, signature: string): Promise<void> {
    const event = this.billingPort.constructEvent(payload, signature)

    await this.transaction.runInTransaction(async () => {
      if (await this.webhookRepo.exists(event.id)) {
        this.logger.info(`Duplicate webhook event: ${event.id}`)
        return
      }

      await this.webhookRepo.logEvent({
        externalId: event.id,
        provider: this.billingPort.getProviderName(),
        type: event.type,
        payload: event.data.object,
        status: 'pending'
      })

      try {
        await this.processEvent(event)
        await this.webhookRepo.markAsProcessed(event.id)
      } catch (err) {
        this.logger.error(`Failed to process webhook event: ${event.id}`, { err })
        throw err
      }
    })
  }

  private async processEvent(event: any) {
    const data = event.data.object

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await this.orgRepo.updatePlan(data.customer, data.plan?.id || data.items?.data?.[0]?.price?.id)
        break
      // Add other cases as needed
    }
  }
}
