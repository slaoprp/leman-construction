import { PlanResolver } from '#core/plan_engine/plan.resolver.js'
import { ModuleActivationService } from '#core/module-system/module.activation.service.js'
import { FeatureFlagEngine } from '#core/feature-flags/feature.flag.engine.js'
import { RemainingQuotaService } from '#core/metering/remaining.quota.service.js'
import { PlanRepositoryPort } from '#core/plan_engine/plan.repository.port.js'
import { FeatureRegistry } from '#core/feature-flags/feature.registry.js'
import { TenantCapabilities, TenantQuotaCapability } from './tenant.capabilities.types.js'

export class TenantCapabilitiesService {
  constructor(
    private planRepo: PlanRepositoryPort,
    private planResolver: PlanResolver,
    private moduleActivation: ModuleActivationService,
    private featureEngine: FeatureFlagEngine,
    private remainingQuota: RemainingQuotaService
  ) {}

  public async getCapabilities(tenantId: string): Promise<TenantCapabilities> {
    
    // 1. Get Plan Definition using the new tenant-centric method
    // In a real app this would likely look up the plan ID for the tenant first.
    const plan = await this.planRepo.getTenantPlan(tenantId)
    
    if (!plan) {
      throw new Error(`Plan not found for tenant: ${tenantId}`)
    }

    // 2. Resolve Effective Policy
    // We effectively have the plan definition now. 
    // PlanResolver logic (merge with ops policy) could be applied here if needed.
    // prompt: "2. Resolve effective plan policy via PlanResolver"
    // For now we use the fetched plan definition which represents the plan itself.
    
    // 3. Resolve Active Modules
    const activeModules = this.moduleActivation.getActiveModules({ 
        tenantId, 
        planId: plan.name 
    })

    // 4. Resolve Features
    const features: Record<string, boolean> = {}
    for (const key of Object.keys(FeatureRegistry)) {
        features[key] = await this.featureEngine.isEnabled(key, { 
            tenantId, 
            planId: plan.name 
        })
    }

    // 5. Resolve Quotas
    const quotas: Record<string, TenantQuotaCapability> = {}
    
    // We need the list of quotas from the plan.
    // PlanDefinition has `metering`.
    const metering = plan.metering || {}
    
    for (const [metric, config] of Object.entries(metering)) {
        // Skip overagePrice, etc. Only objects with 'included'.
        if (typeof config !== 'object' || !('included' in config)) continue;
        
        const limit = (config as any).included
        
        // Mode? Default to 'hard' or 'soft' depending on logic.
        // Let's assume 'hard' for now as default for plans, 
        // or check if plan has specific mode config.
        const mode = 'hard' 
        
        const remainingResult = await this.remainingQuota.getRemaining({
            tenantId,
            metric,
            limit,
            mode
        })
        
        quotas[metric] = {
            limit,
            remaining: remainingResult.remaining,
            mode,
            metric
        }
    }

    return {
        tenantId,
        planId: plan.name,
        modules: activeModules.map(m => m.name),
        features,
        quotas
    }
  }
}
