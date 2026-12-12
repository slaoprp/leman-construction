export interface BillingPort {
  createCustomer(tenantId: string, email: string): Promise<string>
  createSubscription(customerId: string, planId: string): Promise<string>
  cancelSubscription(subscriptionId: string): Promise<void>
  constructEvent(payload: string | Buffer, signature: string): any
  getProviderName(): string
}
