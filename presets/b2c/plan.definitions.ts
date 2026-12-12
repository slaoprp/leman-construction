import { PlanDefinition } from '../../apps/api/app/core/plan_engine/plan.types'

export const plans: Record<string, PlanDefinition> = {
  free: {
    name: 'free',
    rateLimit: { requestsPerMinute: 20, pdfPerMinute: 2, maxActiveJobs: 1 },
    storage: { maxGB: 0.5 },
    users: { maxUsers: 1 },
    modules: ['core'],
    worker: { priority: 5 },
    backup: { frequency: 'weekly' },
    sla: { supportLevel: 'standard' },
    metering: {
      api_request: { included: 1000 },
      pdf_generated: { included: 5 },
      job_executed: { included: 10 },
      overagePrice: 0,
    },
  },

  pro: {
    name: 'pro',
    rateLimit: { requestsPerMinute: 100, pdfPerMinute: 10, maxActiveJobs: 5 },
    storage: { maxGB: 10 },
    users: { maxUsers: 1 },
    modules: ['core', 'advanced_pdf'],
    worker: { priority: 3 },
    backup: { frequency: 'daily' },
    sla: { supportLevel: 'standard' },
    metering: {
      api_request: { included: 50000 },
      pdf_generated: { included: 100 },
      job_executed: { included: 500 },
      overagePrice: 0.05,
    },
  },

  premium: {
    name: 'premium',
    rateLimit: { requestsPerMinute: 500, pdfPerMinute: 50, maxActiveJobs: 20 },
    storage: { maxGB: 100 },
    users: { maxUsers: 1 },
    modules: ['core', 'advanced_pdf', 'api_access'],
    worker: { priority: 1 },
    backup: { frequency: 'daily' },
    sla: { supportLevel: 'priority' },
    metering: {
      api_request: { included: 500000 },
      pdf_generated: { included: 1000 },
      job_executed: { included: 5000 },
      overagePrice: 0.02,
    },
  },
}
