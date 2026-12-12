import { TenantDashboardService } from '#core/dashboard/tenant.dashboard.service.js'
import { remainingQuotaServiceFor } from './quota.js'
import { featureFlagEngine } from './feature_flags.js'
import { PlanResolver } from '#core/plan_engine/plan.resolver.js'
import { usageReaderFor } from '#infrastructure/usage_composition.js'

const planResolver = new PlanResolver()

/** Le tableau de bord d'une organisation, lu dans SA base (cf. `start/quota.ts`). */
export function tenantDashboardServiceFor(tenantDb: unknown): TenantDashboardService {
  return new TenantDashboardService(
    usageReaderFor(tenantDb),
    remainingQuotaServiceFor(tenantDb),
    featureFlagEngine,
    planResolver
  )
}
