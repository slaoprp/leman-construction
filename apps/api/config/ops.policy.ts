import { OpsPolicy, OpsPolicySchema } from './ops.policy.schema.js'

export const opsPolicy: OpsPolicy = {
  backup: {
    enabled: true,
    frequency: 'daily',
    retentionDays: 30,
    perTenant: true,
    storage: 's3'
  },

  disasterRecovery: {
    rpoHours: 24,
    rtoMinutes: 60
  },

  rateLimit: {
    enabled: true,
    perTenant: {
      requestsPerMinute: 100,
      pdfPerMinute: 20,
      maxActiveJobs: 10
    },
    login: {
      attemptsPerMinute: 5,
      blockDurationMinutes: 10
    }
  },

  database: {
    maxActiveTenantPools: 200,
    poolTtlMinutes: 30,
    retentionDays: 90
  },
  billing: {
    enabled: true,
    provider: 'mock'
  }
}

// Fail fast if config is invalid
OpsPolicySchema.parse(opsPolicy)
