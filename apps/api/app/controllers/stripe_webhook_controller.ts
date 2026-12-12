import { HttpContext } from '@adonisjs/core/http'
import { BillingService } from '../core/billing/billing.service.js'
import { StripeBillingAdapter } from '../infrastructure/adapters/stripe_billing_adapter.js'
import { LucidWebhookRepository } from '../infrastructure/adapters/lucid_webhook_repository.js'
import { LucidOrganizationRepository } from '../infrastructure/adapters/lucid_organization_repository.js'
import { AdonisLoggerAdapter } from '../infrastructure/adapters/adonis_logger_adapter.js'
import { LucidTransactionAdapter } from '../infrastructure/adapters/lucid.transaction.adapter.js'

export default class StripeWebhookController {
  private service: BillingService

  constructor() {
    // Manual DI for now since we are in transition
    const logger = new AdonisLoggerAdapter()
    const billingPort = new StripeBillingAdapter(
      process.env.STRIPE_SECRET_KEY!, 
      process.env.STRIPE_WEBHOOK_SECRET!,
      logger
    )
    const webhookRepo = new LucidWebhookRepository()
    const orgRepo = new LucidOrganizationRepository()
    
    this.service = new BillingService(billingPort, webhookRepo, orgRepo, logger, new LucidTransactionAdapter())
  }

  public async handle({ request, response }: HttpContext) {
    const signature = request.header('stripe-signature')
    
    if (!signature) {
      return response.status(400).send('Missing signature')
    }

    const rawBody = request.raw()
    
    if (!rawBody) {
      return response.status(400).send('Empty body')
    }

    try {
      await this.service.handleWebhook(rawBody, signature)
      return response.status(200).send({ received: true })
    } catch (err: any) {
      if (err.message === 'Invalid signature') {
        return response.status(400).send('Invalid signature')
      }
      return response.status(500).send('Internal Server Error')
    }
  }
}
