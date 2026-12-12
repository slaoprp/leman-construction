import { describe, it, expect } from 'vitest'
import { EffectivePolicyContext } from '#core/plan_engine/effective.policy.context.js'

describe('EffectivePolicyContext', () => {
  it('matches expected shape for resolved policy + plan', () => {
    const ctx: EffectivePolicyContext = {
      policy: {
        backup: {
          enabled: true,
          frequency: 'daily',
          retentionDays: 7,
          perTenant: true,
          storage: 'local',
        },
        disasterRecovery: {
          rpoHours: 24,
          rtoMinutes: 60,
        },
        rateLimit: {
          enabled: true,
          perTenant: {
            requestsPerMinute: 100,
            pdfPerMinute: 10,
            maxActiveJobs: 5,
          },
          login: {
            attemptsPerMinute: 10,
            blockDurationMinutes: 15,
          },
        },
        database: {
          maxActiveTenantPools: 20,
          poolTtlMinutes: 30,
          retentionDays: 30,
        },
        billing: {
          enabled: true,
          provider: 'mock',
        },
      },
      plan: {
        name: 'free',
      },
    }

    expect(ctx.plan.name).toBe('free')
    expect(ctx.policy.backup.enabled).toBe(true)
    expect(ctx.policy.billing.provider).toBe('mock')
  })
})
