import { describe, it, expect, vi, beforeEach } from 'vitest'
import { StripeBillingAdapter } from '#infrastructure/adapters/stripe_billing_adapter'

vi.mock('stripe', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      customers: { create: vi.fn() },
      subscriptions: { create: vi.fn(), cancel: vi.fn() },
      webhooks: { constructEvent: vi.fn() }
    }))
  }
})

describe('StripeBillingAdapter', () => {
  let mockLogger: any

  beforeEach(() => {
    vi.clearAllMocks()
    mockLogger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  })

  it('should construct event correctly', () => {
    const adapter = new StripeBillingAdapter('sk_test', 'whsec_testing', mockLogger)
    const stripeInstance = (adapter as any).stripe
    stripeInstance.webhooks.constructEvent.mockReturnValue({ id: 'evt_1' })
    
    const event = adapter.constructEvent('payload', 'sig')
    
    expect(event.id).toBe('evt_1')
    expect(stripeInstance.webhooks.constructEvent).toHaveBeenCalledWith('payload', 'sig', 'whsec_testing')
  })

  it('should create customer', async () => {
    const adapter = new StripeBillingAdapter('sk_test', 'whsec_testing', mockLogger)
    const stripeInstance = (adapter as any).stripe
    stripeInstance.customers.create.mockResolvedValue({ id: 'cus_1' })
    
    const id = await adapter.createCustomer('ten_1', 'test@example.com')
    
    expect(id).toBe('cus_1')
  })
})
