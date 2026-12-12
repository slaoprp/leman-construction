import { describe, it, expect } from 'vitest'
import { mergePolicy } from '#core/plan_engine/policy.merger'
import { OpsPolicy } from '#config/ops.policy.schema'
import { PlanDefinition } from '#core/plan_engine/plan.types'

describe('PolicyMerger', () => {
  const baseOpsPolicy: any = {
    rateLimit: {
      perTenant: {
        requests: 100,
        burst: 10
      }
    },
    backup: {
      frequency: 'daily',
      retention: 7
    }
  }

  it('should override rate limits from plan', () => {
    const plan: any = {
      rateLimit: {
        requests: 500
      }
    }

    const effective = mergePolicy(baseOpsPolicy, plan)

    expect(effective.rateLimit.perTenant.requests).toBe(500)
    expect(effective.rateLimit.perTenant.burst).toBe(10) // Preserved from base
  })

  it('should override backup frequency from plan', () => {
    const plan: any = {
      backup: {
        frequency: 'hourly'
      }
    }

    const effective = mergePolicy(baseOpsPolicy, plan)

    expect(effective.backup.frequency).toBe('hourly')
  })

  it('should accept twice-daily backup frequency', () => {
    const plan: any = {
      backup: {
        frequency: 'twice-daily'
      }
    }

    const effective = mergePolicy(baseOpsPolicy, plan)

    expect(effective.backup.frequency).toBe('twice-daily')
  })

  it('should keep base values if plan does not provide them', () => {
    const plan: any = {}

    const effective = mergePolicy(baseOpsPolicy, plan)

    expect(effective.rateLimit.perTenant.requests).toBe(100)
    expect(effective.backup.frequency).toBe('daily')
  })
})
