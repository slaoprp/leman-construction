import { UsageReader } from '#core/metering/usage.reader.js'
import { RemainingQuotaService } from '#core/metering/remaining.quota.service.js'
import { FeatureFlagEngine } from '#core/feature-flags/feature.flag.engine.js'
import { PlanResolver } from '#core/plan_engine/plan.resolver.js'
import { TenantDashboardStats, TenantModuleStat, TenantQuotaStat, TenantUsageStat } from './dashboard.types.js'

export class TenantDashboardService {
  constructor(
    private usageReader: UsageReader,
    private remainingQuotaService: RemainingQuotaService,
    private featureEngine: FeatureFlagEngine,
    private planResolver: PlanResolver
  ) {}

  public async getStats(params: {
    tenantId: string
    planId: string
    metrics: string[]
  }): Promise<TenantDashboardStats> {
    const { tenantId, planId, metrics } = params

    // 1. Resolve Plan
    const resolvedPlan = this.planResolver.resolve(planId)
    
    // 2. Aggregate Usage & Quotas
    const usageStats: TenantUsageStat[] = []
    const quotaStats: TenantQuotaStat[] = []

    for (const metric of metrics) {
      // Get Usage
      const used = await this.usageReader.getCurrentMonthlyUsage(metric)
      usageStats.push({ metric, used })

      // Determine Limit from Plan
      // We safely access the metering config. If not present, limit is null (unlimited).
      // Note: In a real scenario, we might merge with ops policy here, but we stick to plan definition as requested.
      const limit = (resolvedPlan.metering as any)?.[metric]?.included ?? null
      
      // Get Remaining Quota
      // We assume 'soft' mode for dashboard display unless critical enforcement logic dictates otherwise.
      const quota = await this.remainingQuotaService.getRemaining({
        tenantId,
        metric,
        limit,
        mode: 'soft'
      })

      quotaStats.push({
        metric,
        remaining: quota.remaining,
        limit
      })
    }

    // 3. Resolve Modules
    const moduleStats: TenantModuleStat[] = []
    const planModules = resolvedPlan.modules || []

    for (const module of planModules) {
      const isEnabled = await this.featureEngine.isEnabled(module, { tenantId, planId })
      moduleStats.push({ module, isEnabled })
    }

    return {
      tenantId,
      planId,
      usage: usageStats,
      quotas: quotaStats,
      modules: moduleStats
    }
  }
}
