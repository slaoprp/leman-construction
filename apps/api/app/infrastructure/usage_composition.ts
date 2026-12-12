import { UsageReader } from '../core/metering/usage.reader.js'
import { UsageRecorder } from '../core/metering/usage.recorder.js'
import { PostgresUsageRepository } from './adapters/postgres_usage_repository.js'
import { RedisQueueAdapter } from './adapters/redis_queue_adapter.js'
import { RedisMetricsAdapter } from './adapters/redis_metrics_adapter.js'
import { AdonisLoggerAdapter } from './adapters/adonis_logger_adapter.js'
import { SystemClock } from './system/system.clock.js'

/**
 * Le métrage d'un locataire, assemblé à un seul endroit.
 *
 * `UsageReader` et `UsageRecorder` ont changé de forme (ports injectés,
 * horloge donnée) et trois appelants — `RateLimitMiddleware`, `PDFService`,
 * `QueueService` — étaient restés sur l'ancienne : `new UsageReader(db)` et un
 * `UsageRecorder.record(db, …)` statique qui n'existe plus. Rien ne les
 * compilait (`pnpm typecheck` ne lisait que `app/core`), donc rien ne l'a dit.
 */
export function usageReaderFor(tenantDb: unknown): UsageReader {
  return new UsageReader(new PostgresUsageRepository(tenantDb as never), new SystemClock())
}

export function usageRecorderFor(tenantDb: unknown): UsageRecorder {
  return new UsageRecorder(
    new PostgresUsageRepository(tenantDb as never),
    new RedisQueueAdapter(),
    new RedisMetricsAdapter(),
    new AdonisLoggerAdapter()
  )
}
