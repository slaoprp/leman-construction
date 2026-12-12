import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BillingService } from '#core/billing/billing.service'
import { BillingPort } from '#core/ports/billing.port'
import { WebhookRepositoryPort } from '#core/ports/webhook.repository.port'
import { OrganizationRepositoryPort } from '#core/ports/organization.repository.port'
import { LoggerPort } from '#core/ports/logger.port'
import { MockTransaction } from '../mocks/mock.transaction'

describe('Chaos: Billling Out-of-Order Webhooks', () => {
    let mockBillingPort: BillingPort
    let mockWebhookRepo: WebhookRepositoryPort
    let mockOrgRepo: OrganizationRepositoryPort
    let mockLogger: LoggerPort
    let mockTransaction: MockTransaction
    let service: BillingService
  
    beforeEach(() => {
      mockBillingPort = {
        createCustomer: vi.fn(),
        createSubscription: vi.fn(),
        cancelSubscription: vi.fn(),
        constructEvent: vi.fn(),
        getProviderName: vi.fn().mockReturnValue('stripe')
      }
      mockWebhookRepo = {
        exists: vi.fn(),
        logEvent: vi.fn(),
        markAsProcessed: vi.fn()
      }
      mockOrgRepo = {
        updatePlan: vi.fn(),
        getPlanByName: vi.fn()
      }
      mockLogger = {
        info: vi.fn(),
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn()
      }
      mockTransaction = new MockTransaction()
      service = new BillingService(mockBillingPort, mockWebhookRepo, mockOrgRepo, mockLogger, mockTransaction)
    })
  
    it('should ignore already processed events even if they arrive again', async () => {
      // Simulate out of order arrival
      const eventId = 'evt_ooo_1'
      
      // First attempt: processed successfully (simulated by existing logic)
      vi.mocked(mockBillingPort.constructEvent).mockReturnValue({
        id: eventId,
        type: 'sub_updated',
        data: {
          object: {
            customer: 'cus_ooo_1',
            plan: { id: 'pro' }
          }
        }
      })
      vi.mocked(mockWebhookRepo.exists).mockResolvedValueOnce(false).mockResolvedValueOnce(true)
      
      // Process first time
      await service.handleWebhook({}, 'sig1')
      
      // Process second time (simulate retry from Stripe)
      await service.handleWebhook({}, 'sig1')
  
      // Should have checked existence twice
      expect(mockWebhookRepo.exists).toHaveBeenCalledTimes(2)
      
      // Should have logged logic only once
      expect(mockWebhookRepo.logEvent).toHaveBeenCalledTimes(1)
      expect(mockLogger.info).toHaveBeenCalledWith(expect.stringContaining('Duplicate'))
    })
  })
