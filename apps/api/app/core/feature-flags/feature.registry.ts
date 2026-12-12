import { FeatureDefinition } from './feature.types.js'

export const FeatureRegistry: Record<string, FeatureDefinition> = {
  'advanced_pdf': {
    name: 'advanced_pdf',
    isEnabledByDefault: false
  },
  'beta_dashboard': {
    name: 'beta_dashboard',
    isEnabledByDefault: false
  }
}
