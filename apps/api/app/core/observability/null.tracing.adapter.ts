import { TracingPort, TracingSpan } from './tracing.port.js'

class NullSpan implements TracingSpan {
  setAttribute() {}
  addEvent() {}
  recordException() {}
  end() {}
}

export class NullTracingAdapter implements TracingPort {
  startSpan(): TracingSpan {
    return new NullSpan()
  }
}
