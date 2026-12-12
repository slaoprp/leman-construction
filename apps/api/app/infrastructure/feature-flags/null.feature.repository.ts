import { FeatureRepositoryPort } from '#core/feature-flags/feature.port.js'

export class NullFeatureRepository implements FeatureRepositoryPort {
  async getStrategy() {
    return null
  }
}
