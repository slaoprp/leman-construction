import { FeatureFlagEngine } from '#core/feature-flags/feature.flag.engine.js'
import { NullFeatureRepository } from '#infrastructure/feature-flags/null.feature.repository.js'

// Use a Null Repository for now until DB/Redis implementation is ready
const featureRepository = new NullFeatureRepository()

export const featureFlagEngine = new FeatureFlagEngine(featureRepository)
