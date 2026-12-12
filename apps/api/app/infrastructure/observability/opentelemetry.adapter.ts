import { trace } from '@opentelemetry/api'
import { TracingPort, TracingSpan } from '#core/observability/tracing.port.js'

export class OpenTelemetryTracingAdapter implements TracingPort {
  startSpan(name: string, attributes?: Record<string, any>): TracingSpan {
    const tracer = trace.getTracer('saas-blueprint')
    const span = tracer.startSpan(name)

    if (attributes) {
      for (const [k, v] of Object.entries(attributes)) {
        span.setAttribute(k, v)
      }
    }

    return {
      setAttribute: span.setAttribute.bind(span),
      addEvent: span.addEvent.bind(span),
      recordException: span.recordException.bind(span),
      end: span.end.bind(span),
    }
  }
}
