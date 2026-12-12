import { OpsPolicy } from '#config/ops.policy.schema.js'
import { PlanDefinition } from './plan.types.js'

/**
 * Deep merges the base OpsPolicy with a specific PlanDefinition 
 * to create the effective policy for a tenant.
 */
export function mergePolicy(base: OpsPolicy, plan: PlanDefinition): OpsPolicy {
  return {
    ...base,
    rateLimit: {
      ...base.rateLimit,
      perTenant: {
        ...base.rateLimit.perTenant,
        ...(plan.rateLimit || {})
      }
    },
    backup: {
      ...base.backup,
      frequency: plan.backup?.frequency || base.backup.frequency
    },
    // Add other merges as needed (storage, users, etc.)
  }
}
