import { BillingPort } from '#core/ports/billing.port.js'
import Stripe from 'stripe'
import { LoggerPort } from '#core/ports/logger.port.js'

export class StripeBillingAdapter implements BillingPort {
  private stripe: Stripe

  constructor(
    apiKey: string,
    private webhookSecret: string,
    private logger: LoggerPort
  ) {
    this.stripe = new Stripe(apiKey, {
      apiVersion: '2023-10-16' as any,
    })
  }

  public getProviderName(): string {
    return 'stripe'
  }

  public async createCustomer(tenantId: string, email: string): Promise<string> {
    return this.withRetry(async () => {
      const customer = await this.stripe.customers.create({
        email,
        metadata: { tenantId },
      })
      return customer.id
    })
  }

  public async createSubscription(customerId: string, planId: string): Promise<string> {
    return this.withRetry(async () => {
      const subscription = await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: planId }],
      })
      return subscription.id
    })
  }

  public async cancelSubscription(subscriptionId: string): Promise<void> {
    await this.stripe.subscriptions.cancel(subscriptionId)
  }

  public constructEvent(payload: string | Buffer, signature: string): any {
    return this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret)
  }

  private async withRetry<T>(fn: () => Promise<T>, attempts: number = 3): Promise<T> {
    for (let i = 0; i < attempts; i++) {
      try {
        return await fn()
      } catch (err: any) {
        if (i === attempts - 1) throw err
        this.logger.warn(`[StripeBillingAdapter] Call failed, retrying... (Attempt ${i + 1})`, { err })
      }
    }
    throw new Error('Retry exhaustion')
  }
}
