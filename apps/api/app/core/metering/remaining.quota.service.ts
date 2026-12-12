import { StrictQuotaService } from './strict.quota.service.js'
import { UsageReader } from './usage.reader.js'
import { QuotaPolicy } from './quota.policy.js'

export type QuotaMode = 'soft' | 'hard'

export class RemainingQuotaService {

  constructor(
    private strictService: StrictQuotaService,
    private usageReader: UsageReader,
    private policy: QuotaPolicy
  ) {}

  async getRemaining(params: {
    tenantId: string
    metric: string
    limit: number | null
    mode: QuotaMode
  }) {

    if (params.limit === null) {
      return {
        limit: null,
        remaining: Infinity,
        mode: params.mode
      }
    }

    if (params.mode === 'hard') {
      const result = await this.strictService.consume({
        tenantId: params.tenantId,
        metric: params.metric,
        amount: 0,
        limit: params.limit
      })

      return {
        limit: params.limit,
        remaining: result.remaining,
        mode: 'hard'
      }
    }

    const current = await this.usageReader.getCurrentMonthlyUsage(params.metric)

    const evaluation = this.policy.evaluate({
      current,
      amount: 0,
      limit: params.limit,
      mode: 'soft'
    })

    return {
      limit: params.limit,
      remaining: evaluation.remaining,
      mode: 'soft'
    }
  }
}
