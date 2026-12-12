import { PlanDefinition } from '#core/plan_engine/plan.types.js'

export interface PlanRepositoryPort {
  getPlan(planId: string): Promise<PlanDefinition | null>
  // Assuming a direct tenant-to-plan resolution capability for capabilities service usage
  getTenantPlan(tenantId: string): Promise<PlanDefinition | null>
}
