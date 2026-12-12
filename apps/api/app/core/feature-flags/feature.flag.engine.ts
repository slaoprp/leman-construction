import { FeatureRepositoryPort } from './feature.port.js'
import { FeatureRegistry } from './feature.registry.js'
import { FeatureContext } from './feature.context.js'
import { FeatureEvaluator } from './feature.evaluator.js'

export class FeatureFlagEngine {
  constructor(
    private repository: FeatureRepositoryPort
  ) {}

  async isEnabled(
    feature: string,
    context: FeatureContext
  ): Promise<boolean> {

    // 1️⃣ FAST FAIL — Unknown feature
    const definition = FeatureRegistry[feature]
    if (!definition) {
      return false
    }

    // 2️⃣ Only now we query repository
    const override = await this.repository.getStrategy(feature)

    // 3️⃣ No override → fallback to default
    if (!override) {
      return definition.isEnabledByDefault
    }

    // 4️⃣ Evaluate strategy
    return FeatureEvaluator.isEnabledFor(override, context)
  }
}
