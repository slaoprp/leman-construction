import { StrictQuotaService } from '#core/metering/strict.quota.service.js'
import { QuotaPolicy } from '#core/metering/quota.policy.js'
import { RemainingQuotaService } from '#core/metering/remaining.quota.service.js'
import { RedisQuotaReservation } from '#infrastructure/quota/redis.quota.reservation.js'
import { usageReaderFor } from '#infrastructure/usage_composition.js'
import { TenantResolver } from '#infrastructure/tenant_resolver.js'

/*
 * Les quotas d'une organisation se lisent dans SA base.
 *
 * Ce fichier exportait un `UsageReader` unique bâti sur un dépôt sans base de
 * locataire : il lisait l'usage dans la base MAÎTRE, qui n'a pas ces tables.
 * La route de quota et les outils MCP en dépendaient. Ce qui est partagé
 * (réservation Redis, politique) le reste ; le lecteur se construit par
 * organisation.
 */
const strict = new StrictQuotaService(new RedisQuotaReservation())
const policy = new QuotaPolicy()

/** Le service de quota restant, branché sur la base d'une organisation. */
export function remainingQuotaServiceFor(tenantDb: unknown): RemainingQuotaService {
  return new RemainingQuotaService(strict, usageReaderFor(tenantDb), policy)
}

/** Idem, depuis l'identifiant de l'organisation (outils MCP). */
export async function remainingQuotaServiceForTenant(tenantId: string) {
  return remainingQuotaServiceFor(await TenantResolver.poolForOrganization(tenantId))
}

/** L'usage mensuel d'une métrique, lu dans la base de l'organisation. */
export async function currentMonthlyUsageForTenant(metric: string, tenantId: string) {
  const reader = usageReaderFor(await TenantResolver.poolForOrganization(tenantId))
  return reader.getCurrentMonthlyUsage(metric)
}
