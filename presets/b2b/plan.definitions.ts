import { PlanDefinition } from '../../apps/api/app/core/plan_engine/plan.types'

export const plans: Record<string, PlanDefinition> = {
  starter: {
    name: 'starter',
    rateLimit: { requestsPerMinute: 30, pdfPerMinute: 5, maxActiveJobs: 2 },
    storage: { maxGB: 1 },
    users: { maxUsers: 5 },
    modules: ['core'],
    worker: { priority: 5 },
    backup: { frequency: 'daily' },
    sla: { supportLevel: 'standard' },
    metering: {
      api_request: { included: 5000 },
      pdf_generated: { included: 50 },
      job_executed: { included: 100 },
      overagePrice: 0.05,
    },
  },

  business: {
    name: 'business',
    rateLimit: { requestsPerMinute: 200, pdfPerMinute: 20, maxActiveJobs: 10 },
    storage: { maxGB: 50 },
    users: { maxUsers: 50 },
    modules: ['core', 'crm', 'reports', 'api_access'],
    worker: { priority: 3 },
    backup: { frequency: 'daily' },
    sla: { supportLevel: 'priority' },
    metering: {
      api_request: { included: 100000 },
      pdf_generated: { included: 500 },
      job_executed: { included: 2000 },
      overagePrice: 0.02,
    },
  },

  enterprise: {
    name: 'enterprise',
    rateLimit: { requestsPerMinute: 1000, pdfPerMinute: 100, maxActiveJobs: 50 },
    storage: { maxGB: 500 },
    users: { maxUsers: 500 },
    modules: ['core', 'crm', 'reports', 'api_access', 'audit', 'custom_worker'],
    worker: { priority: 1 },
    backup: { frequency: 'hourly' },
    sla: { supportLevel: 'priority' },
    metering: {
      api_request: { included: 1000000 },
      pdf_generated: { included: 5000 },
      job_executed: { included: 10000 },
      overagePrice: 0.01,
    },
  },
}
