import { opsPolicy } from '#config/ops.policy.js'
import { getPlan } from './plan.registry.js'
import { mergePolicy } from './policy.merger.js'
import { EffectivePolicyContext } from './effective.policy.context.js'

export class PlanResolver {
  /**
   * Resolves the effective policy for an organization based on its plan.
   */
  public static resolve(organization: any): EffectivePolicyContext {
    // Current plan name from master DB. Default to 'free'.
    // We assume organization object has plan_id which might be a name or uuid.
    // In our current schema foundations, it's a UUID referencing 'plans'.
    // For now, let's assume membership query joins with 'plans' or we find it.
    
    const planName = organization.plan_name || 'free'
    const planDefinition = getPlan(planName)
    
    const effectivePolicy = mergePolicy(opsPolicy, planDefinition)
    
    return {
      policy: effectivePolicy,
      plan: planDefinition
    }
  }

  /**
   * Resolves a plan definition by ID (instance method for injection compatibility).
   */
  public resolve(planId: string) {
    return getPlan(planId)
  }
}
