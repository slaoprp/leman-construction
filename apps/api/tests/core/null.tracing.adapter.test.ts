import { describe, it, expect, vi } from 'vitest'
import { NullTracingAdapter } from '#core/observability/null.tracing.adapter'

describe('NullTracingAdapter', () => {

  it('should implement TracingPort and not throw', () => {
    const adapter = new NullTracingAdapter()
    
    // Start span should not fail
    expect(() => adapter.startSpan('test_op')).not.toThrow()

    const span = adapter.startSpan('test_op', { foo: 'bar' })
    
    // Span methods should not fail
    expect(() => span.setAttribute('t', 'v')).not.toThrow()
    expect(() => span.addEvent('test_event', { e: 1 })).not.toThrow()
    expect(() => span.recordException(new Error('test'))).not.toThrow()
    expect(() => span.end()).not.toThrow()
  })

})
