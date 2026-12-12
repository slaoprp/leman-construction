import crypto from 'node:crypto'
import { RolloutStrategy } from './feature.types.js'
import { FeatureContext } from './feature.context.js'

export class FeatureEvaluator {
  static isEnabledFor(
    strategy: RolloutStrategy,
    context: FeatureContext
  ): boolean {
    switch (strategy.type) {
      case 'global':
        return strategy.isEnabled

      case 'tenant':
        return strategy.tenantIds.includes(context.tenantId)

      case 'plan':
        return context.planId
          ? strategy.plans.includes(context.planId)
          : false

      case 'percentage':
        const hash = crypto
          .createHash('sha256')
          .update(context.tenantId)
          .digest('hex')

        const bucket = parseInt(hash.slice(0, 8), 16) % 100
        return bucket < strategy.percentage

      default:
        return false
    }
  }
}
