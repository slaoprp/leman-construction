import { z } from 'zod'

export const OpsPolicySchema = z.object({
  backup: z.object({
    enabled: z.boolean(),
    frequency: z.enum(['daily', 'twice-daily', 'hourly']),
    retentionDays: z.number(),
    perTenant: z.boolean(),
    storage: z.enum(['s3', 'local'])
  }),
  disasterRecovery: z.object({
    rpoHours: z.number(),
    rtoMinutes: z.number()
  }),
  rateLimit: z.object({
    enabled: z.boolean(),
    perTenant: z.object({
      requestsPerMinute: z.number(),
      pdfPerMinute: z.number(),
      maxActiveJobs: z.number()
    }),
    login: z.object({
      attemptsPerMinute: z.number(),
      blockDurationMinutes: z.number()
    })
  }),
  database: z.object({
    maxActiveTenantPools: z.number(),
    poolTtlMinutes: z.number(),
    retentionDays: z.number()
  }),
  billing: z.object({
    enabled: z.boolean(),
    provider: z.enum(['stripe', 'mock'])
  })
})

export type OpsPolicy = z.infer<typeof OpsPolicySchema>
