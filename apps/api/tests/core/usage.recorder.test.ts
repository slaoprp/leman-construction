import { describe, it, expect, vi } from 'vitest'
import { UsageRecorder } from '#core/metering/usage.recorder'

describe('UsageRecorder', () => {
  it('uses fallback queue when primary persistence fails', async () => {
    const repo = { record: vi.fn().mockRejectedValue(new Error('db down')) }
    const queue = { push: vi.fn().mockResolvedValue(undefined) }
    const metrics = {
      getQueueSize: vi.fn().mockResolvedValue(0),
      increment: vi.fn().mockResolvedValue(undefined),
    }
    const logger = { info: vi.fn(), error: vi.fn() }

    const recorder = new UsageRecorder(
      repo as any,
      queue as any,
      metrics as any,
      logger as any
    )

    await recorder.record({ organizationId: 'org_1', metric: 'api_request', value: 1 })
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(queue.push).toHaveBeenCalled()
    expect(metrics.increment).toHaveBeenCalledWith('metering_fallback_total')
  })

  it('drops event when fallback queue is full', async () => {
    const repo = { record: vi.fn().mockRejectedValue(new Error('db down')) }
    const queue = { push: vi.fn().mockResolvedValue(undefined) }
    const metrics = {
      getQueueSize: vi.fn().mockResolvedValue(10000),
      increment: vi.fn().mockResolvedValue(undefined),
    }
    const logger = { info: vi.fn(), error: vi.fn() }

    const recorder = new UsageRecorder(
      repo as any,
      queue as any,
      metrics as any,
      logger as any
    )

    await recorder.record({ organizationId: 'org_1', metric: 'api_request', value: 1 })
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(queue.push).not.toHaveBeenCalled()
    expect(metrics.increment).toHaveBeenCalledWith('metering_dropped_total')
  })
})
