import { AsyncLocalStorage } from 'node:async_hooks'
import { randomUUID } from 'node:crypto'

export interface TraceContext {
  correlationId: string
  tenantId?: string
}

export const traceContextStorage = new AsyncLocalStorage<TraceContext>()

export const getTraceContext = () => traceContextStorage.getStore()

export const withTraceContext = <T>(
  context: Partial<TraceContext>,
  callback: () => T
): T => {
  const current = traceContextStorage.getStore()
  const completeContext: TraceContext = {
    correlationId: context.correlationId || current?.correlationId || randomUUID(),
    tenantId: context.tenantId || current?.tenantId
  }
  
  return traceContextStorage.run(completeContext, callback)
}
