import { describe, it, expect, vi, beforeEach } from 'vitest'
import { StripeBillingAdapter } from '#infrastructure/adapters/stripe_billing_adapter'

// Mock the stripe module without importing it
vi.mock('stripe', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      customers: { create: vi.fn() },
      subscriptions: { 
        create: vi.fn(),
        cancel: vi.fn()
      },
      webhooks: { constructEvent: vi.fn() }
    }))
  }
})

describe('StripeBillingAdapter - Retry Logic', () => {
  let mockLogger: any

  beforeEach(() => {
    vi.clearAllMocks()
    mockLogger = {
      info: vi.fn(),
      error: vi.fn(),
      warn: vi.fn(),
      debug: vi.fn()
    }
  })

  it('should retry subscription creation on timeout', async () => {
    const adapter = new StripeBillingAdapter('sk_test', 'whsec_testing', mockLogger)
    
    // Gain access to the mocked stripe instance
    const stripeInstance = (adapter as any).stripe
    
    stripeInstance.subscriptions.create
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValueOnce({ id: 'sub_retry_ok' })

    const result = await adapter.createSubscription('cus_1', 'price_1')

    expect(result).toBe('sub_retry_ok')
    expect(stripeInstance.subscriptions.create).toHaveBeenCalledTimes(2)
    expect(mockLogger.warn).toHaveBeenCalledWith(expect.stringContaining('retrying'), expect.anything())
  })
})
