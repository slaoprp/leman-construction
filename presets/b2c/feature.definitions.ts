import { FeatureDefinition } from '../../apps/api/app/core/feature-flags/feature.types'

export const features: Record<string, FeatureDefinition> = {
  advanced_pdf: {
    name: 'advanced_pdf',
    defaultEnabled: false,
  },
  beta_dashboard: {
    name: 'beta_dashboard',
    defaultEnabled: true,
  },
  dark_mode: {
    name: 'dark_mode',
    defaultEnabled: true,
  },
}
