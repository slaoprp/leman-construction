import { describe, it, expect, vi } from 'vitest'
import { EnforcementService } from '#core/metering/enforcement.service'
import { UsageReader } from '#core/metering/usage.reader'

describe('EnforcementService', () => {
  const mockUsageReader = {
    getCurrentMonthlyUsage: vi.fn()
  } as unknown as UsageReader

  it('should allow usage when quota is not reached', async () => {
    vi.mocked(mockUsageReader.getCurrentMonthlyUsage).mockResolvedValue(50)
    const service = new EnforcementService(mockUsageReader)

    const result = await service.canConsume('t1', 'api_request', { mode: 'soft', limit: 100 })

    expect(result.isAllowed).toBe(true)
    expect(result.overage).toBe(0)
  })

  it('should allow usage but mark as overage when quota is reached (soft)', async () => {
    vi.mocked(mockUsageReader.getCurrentMonthlyUsage).mockResolvedValue(100)
    const service = new EnforcementService(mockUsageReader)

    const result = await service.canConsume('t1', 'api_request', { mode: 'soft', limit: 100 })

    expect(result.isAllowed).toBe(true)
    expect(result.overage).toBe(1) // 100 + 1 = 101 usage with 100 limit => 1 overage
  })

  it('should allow usage but mark as overage when quota is exceeded (soft)', async () => {
    vi.mocked(mockUsageReader.getCurrentMonthlyUsage).mockResolvedValue(120)
    const service = new EnforcementService(mockUsageReader)

    const result = await service.canConsume('t1', 'api_request', { mode: 'soft', limit: 100 })

    expect(result.isAllowed).toBe(true)
    expect(result.overage).toBe(21)
  })

  it('should block usage when quota is exceeded (hard)', async () => {
    vi.mocked(mockUsageReader.getCurrentMonthlyUsage).mockResolvedValue(120)
    const service = new EnforcementService(mockUsageReader)

    const result = await service.canConsume('t1', 'api_request', { mode: 'hard', limit: 100 })

    expect(result.isAllowed).toBe(false)
    expect(result.overage).toBe(21)
  })
})
