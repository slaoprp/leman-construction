import { PlanDefinition } from '../app/core/plan_engine/plan.types.js'

export const EnterprisePlan: PlanDefinition = {
  name: 'enterprise',
  rateLimit: {
    requestsPerMinute: 1000,
    pdfPerMinute: 50,
    maxActiveJobs: 20
  },
  storage: {
    maxGB: 100
  },
  users: {
    maxUsers: 100
  },
  modules: ['crm', 'reports', 'audit', 'custom_worker'],
  worker: {
    priority: 20
  },
  backup: {
    frequency: 'hourly'
  },
  sla: {
    supportLevel: 'priority'
  },
  metering: {
    api_request: { included: 1000000 },
    pdf_generated: { included: 1000 },
    job_executed: { included: 5000 },
    overagePrice: 0.01
  }
}
