import { describe, it, expect } from 'vitest'
import { TracingPort, TracingSpan } from '#core/observability/tracing.port'

describe('TracingPort Compliance', () => {

  const mockSpan: TracingSpan = {
    setAttribute: () => {},
    addEvent: () => {},
    recordException: () => {},
    end: () => {}
  }

  const mockPort: TracingPort = {
    startSpan: () => mockSpan
  }

  it('should implement TracingSpan', () => {
    expect(typeof mockSpan.setAttribute).toBe('function')
    expect(typeof mockSpan.addEvent).toBe('function')
    expect(typeof mockSpan.recordException).toBe('function')
    expect(typeof mockSpan.end).toBe('function')
  })

  it('should implement TracingPort', () => {
    expect(typeof mockPort.startSpan).toBe('function')
  })

})
