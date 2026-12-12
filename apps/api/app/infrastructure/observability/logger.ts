import { pino } from 'pino'
import { getTraceContext } from '../../../start/tracing.js'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: null, // Avoid adding pid and hostname by default
  timestamp: pino.stdTimeFunctions.isoTime,
  mixin() {
    // Automatically inject correlationId and tenantId into every log
    const context = getTraceContext()
    return {
      correlation_id: context?.correlationId,
      tenant_id: context?.tenantId
    }
  }
})

// Optional HTTP logger middleware factory (using pino-http) can be added here
