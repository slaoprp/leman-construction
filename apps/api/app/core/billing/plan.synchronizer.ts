import { OrganizationRepositoryPort } from '../ports/organization.repository.port.js'

export class PlanSynchronizer {
  constructor(private orgRepo: OrganizationRepositoryPort) {}

  public async syncPlan(organizationId: string, planName: string): Promise<void> {
    const plan = await this.orgRepo.getPlanByName(planName)
    
    if (!plan) {
      throw new Error(`PLAN_NOT_FOUND: ${planName}`)
    }

    await this.orgRepo.updatePlan(organizationId, plan.id)
  }
}
