import { PlanDefinition } from '../app/core/plan_engine/plan.types.js'

export const FreePlan: PlanDefinition = {
  name: 'free',
  rateLimit: {
    requestsPerMinute: 20,
    pdfPerMinute: 2,
    maxActiveJobs: 1
  },
  storage: {
    maxGB: 0.5
  },
  users: {
    maxUsers: 3
  },
  modules: [],
  worker: {
    priority: 5
  },
  backup: {
    frequency: 'daily'
  },
  sla: {
    supportLevel: 'standard'
  },
  metering: {
    api_request: { included: 1000 },
    pdf_generated: { included: 5 },
    job_executed: { included: 10 },
    overagePrice: 0.1
  }
}
