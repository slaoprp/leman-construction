import { PlanDefinition } from '../app/core/plan_engine/plan.types.js'

export const ProPlan: PlanDefinition = {
  name: 'pro',
  rateLimit: {
    requestsPerMinute: 100,
    pdfPerMinute: 10,
    maxActiveJobs: 5
  },
  storage: {
    maxGB: 10
  },
  users: {
    maxUsers: 20
  },
  modules: ['crm', 'reports'],
  worker: {
    priority: 10
  },
  backup: {
    frequency: 'daily'
  },
  sla: {
    supportLevel: 'standard'
  },
  metering: {
    api_request: { included: 50000 },
    pdf_generated: { included: 100 },
    job_executed: { included: 500 },
    overagePrice: 0.05
  }
}
