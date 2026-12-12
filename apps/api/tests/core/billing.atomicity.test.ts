import { describe, it, expect, vi } from 'vitest'
import { BillingService } from '#core/billing/billing.service'

describe('Billing Service Atomicity', () => {
  it('should rollback if processEvent fails', async () => {
    // Mock TransactionPort that executes but we track its calls
    const mockTransaction = {
      runInTransaction: vi.fn().mockImplementation(async (cb) => cb())
    }

    const mockBillingPort = {
      constructEvent: vi.fn().mockReturnValue({ 
        id: 'evt_fail',
        type: 'customer.subscription.created',
        data: { 
          object: { 
            customer: 'cus_1',
            plan: { id: 'pro' }
          }
        }
      }),
      getProviderName: vi.fn().mockReturnValue('stripe')
    }

    const mockWebhookRepo = {
      exists: vi.fn().mockResolvedValue(false),
      logEvent: vi.fn().mockResolvedValue(true),
      markAsProcessed: vi.fn()
    }

    const mockOrgRepo = {
      updatePlan: vi.fn().mockRejectedValue(new Error('Process Crash')) // Simulate crash
    }

    const mockLogger = {
      info: vi.fn(),
      error: vi.fn()
    }

    const service = new BillingService(
      mockBillingPort as any,
      mockWebhookRepo as any,
      mockOrgRepo as any,
      mockLogger as any,
      mockTransaction as any
    )

    // Execute
    await expect(service.handleWebhook('payload', 'sig')).rejects.toThrow('Process Crash')

    // Assertions
    expect(mockTransaction.runInTransaction).toHaveBeenCalled()
    expect(mockWebhookRepo.logEvent).toHaveBeenCalled() // Should have tried to log
    expect(mockOrgRepo.updatePlan).toHaveBeenCalled() // Should have tried to update
    expect(mockWebhookRepo.markAsProcessed).not.toHaveBeenCalled() // critical: should NOT mark as processed if crashed
  })
})
