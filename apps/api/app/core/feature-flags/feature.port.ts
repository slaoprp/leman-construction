import { RolloutStrategy } from './feature.types.js'

export interface FeatureRepositoryPort {
  getStrategy(feature: string): Promise<RolloutStrategy | null>
}
