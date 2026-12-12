import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BillingService } from '#core/billing/billing.service'
import { BillingPort } from '#core/ports/billing.port'
import { WebhookRepositoryPort } from '#core/ports/webhook.repository.port'
import { OrganizationRepositoryPort } from '#core/ports/organization.repository.port'
import { LoggerPort } from '#core/ports/logger.port'
import { MockTransaction } from '../mocks/mock.transaction'

describe('BillingService', () => {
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
      getPlanByName: vi.fn(),
      // Org CRUD methods (added C3.2) — not exercised by BillingService;
      // declared to satisfy the port contract for typecheck.
      create: vi.fn(),
      listByUserId: vi.fn(),
      slugExists: vi.fn(),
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

  it('should skip processing for duplicate webhooks', async () => {
    vi.mocked(mockBillingPort.constructEvent).mockReturnValue({ id: 'evt_1' })
    vi.mocked(mockWebhookRepo.exists).mockResolvedValue(true)

    await service.handleWebhook('payload', 'sig')

    expect(mockWebhookRepo.exists).toHaveBeenCalledWith('evt_1')
    expect(mockWebhookRepo.logEvent).not.toHaveBeenCalled()
  })

  it('should process new subscription event', async () => {
    const mockEvent = {
      id: 'evt_2',
      type: 'customer.subscription.created',
      data: { object: { customer: 'cus_1', plan: { id: 'price_1' } } }
    }
    vi.mocked(mockBillingPort.constructEvent).mockReturnValue(mockEvent)
    vi.mocked(mockWebhookRepo.exists).mockResolvedValue(false)

    await service.handleWebhook('payload', 'sig')

    expect(mockWebhookRepo.logEvent).toHaveBeenCalledWith(expect.objectContaining({ externalId: 'evt_2', status: 'pending' }))
    expect(mockOrgRepo.updatePlan).toHaveBeenCalledWith('cus_1', 'price_1')
    expect(mockWebhookRepo.markAsProcessed).toHaveBeenCalledWith('evt_2')
  })

  it('should handle processing errors gracefully', async () => {
    const mockEvent = {
      id: 'evt_3',
      type: 'customer.subscription.created',
      data: { object: { customer: 'cus_1' } }
    }
    const error = new Error('Processing failed')
    
    vi.mocked(mockBillingPort.constructEvent).mockReturnValue(mockEvent)
    vi.mocked(mockWebhookRepo.exists).mockResolvedValue(false)
    vi.mocked(mockOrgRepo.updatePlan).mockRejectedValue(error)

    await expect(service.handleWebhook('payload', 'sig')).rejects.toThrow('Processing failed')

    expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining('Failed to process webhook event'),
        expect.objectContaining({ err: error })
    )
  })
})
