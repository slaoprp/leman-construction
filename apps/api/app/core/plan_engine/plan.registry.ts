import { FreePlan } from '#plans/free.plan.js'
import { ProPlan } from '#plans/pro.plan.js'
import { EnterprisePlan } from '#plans/enterprise.plan.js'
import { PlanDefinition } from './plan.types.js'

const registry: Record<string, PlanDefinition> = {
  free: FreePlan,
  pro: ProPlan,
  enterprise: EnterprisePlan
}

export function getPlan(name: string): PlanDefinition {
  const plan = registry[name]
  if (!plan) {
    // Fallback to free if not found
    return FreePlan
  }
  return plan
}

export function listPlans(): PlanDefinition[] {
  return Object.values(registry)
}
