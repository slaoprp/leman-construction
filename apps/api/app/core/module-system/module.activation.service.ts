import { ModuleDefinition } from './module.types.js'
import { PlanDefinition } from '#core/plan_engine/plan.types.js'
import { ModuleDependencyValidator } from './module.dependency.validator.js'

export class ModuleActivationService {
  constructor(
    private registry: Record<string, ModuleDefinition>,
    private planRegistry: { get: (name: string) => PlanDefinition },
    private validator: ModuleDependencyValidator = new ModuleDependencyValidator()
  ) {}

  public getActiveModules(params: {
    tenantId: string
    planId: string
  }): ModuleDefinition[] {
    const { planId } = params
    
    // 1. Get Plan
    const plan = this.planRegistry.get(planId)
    
    // 2. Identify Candidates
    const candidates = Object.values(this.registry).filter(module => {
        // Simple case: module definition explicitly requires capabilities
        if (!module.requiredPlanCapabilities || module.requiredPlanCapabilities.length === 0) {
            return true // Always active if no constraints (e.g. core)
        }

        // Check if plan has required capabilities
        // We look for capabilities in `plan.modules` or explicitly in `capabilities` if it exists.
        // Assuming current PlanDefinition uses `modules` as the list of what's provided.
        const providedCapabilities = new Set((plan.modules || []))
        
        return module.requiredPlanCapabilities.every(cap => providedCapabilities.has(cap))
    })

    // 3. Validate Dependencies
    this.validator.validate(candidates)

    return candidates
  }
}
