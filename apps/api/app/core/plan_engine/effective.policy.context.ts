import { OpsPolicy } from '#config/ops.policy.schema.js'
import { PlanDefinition } from './plan.types.js'

export interface EffectivePolicyContext {
  policy: OpsPolicy
  plan: PlanDefinition
}
