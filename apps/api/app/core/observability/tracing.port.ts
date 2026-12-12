export interface TracingSpan {
  setAttribute(key: string, value: any): void
  addEvent(name: string, attributes?: Record<string, any>): void
  recordException(error: Error): void
  end(): void
}

export interface TracingPort {
  startSpan(
    name: string,
    attributes?: Record<string, any>
  ): TracingSpan
}
