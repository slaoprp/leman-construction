import { describe, it, expect, vi } from 'vitest'
import { UsageRecorder } from '#core/metering/usage.recorder'

describe('UsageRecorder Branches', () => {
  it('should handle full fallback queue', async () => {
    const mockRepo = {
      record: vi.fn().mockRejectedValue(new Error('DB Fail'))
    }
    const mockQueue = {
      push: vi.fn()
    }
    const mockMetrics = {
      getQueueSize: vi.fn().mockResolvedValue(10000), // Max size
      increment: vi.fn().mockResolvedValue(true)
    }
    const mockLogger = {
      error: vi.fn(),
      info: vi.fn()
    }

    const recorder = new UsageRecorder(
      mockRepo as any,
      mockQueue as any,
      mockMetrics as any,
      mockLogger as any
    )

    await recorder.record({ metric: 'requests', value: 1 } as any)
    
    // Wait for the async catch block to execute
    await new Promise(resolve => setTimeout(resolve, 10))

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('CRITICAL: Fallback queue full'),
      expect.any(Object)
    )
    expect(mockMetrics.increment).toHaveBeenCalledWith('metering_dropped_total')
    expect(mockQueue.push).not.toHaveBeenCalled()
  })

  it('should handle fatal failure in fallback', async () => {
    const mockRepo = {
      record: vi.fn().mockRejectedValue(new Error('DB Fail'))
    }
    const mockQueue = {
      push: vi.fn().mockRejectedValue(new Error('Redis Fail'))
    }
    const mockMetrics = {
      getQueueSize: vi.fn().mockResolvedValue(0),
      increment: vi.fn().mockRejectedValue(new Error('Metrics Fail'))
    }
    const mockLogger = {
      error: vi.fn(),
      info: vi.fn()
    }

    const recorder = new UsageRecorder(
      mockRepo as any,
      mockQueue as any,
      mockMetrics as any,
      mockLogger as any
    )

    await recorder.record({ metric: 'requests', value: 1 } as any)

    await new Promise(resolve => setTimeout(resolve, 10))

    expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining('CRITICAL: Redis fallback failed'), 
        expect.any(Object)
    )
    // Should try to increment dropped total
    expect(mockMetrics.increment).toHaveBeenCalledWith('metering_dropped_total')
  })
})
