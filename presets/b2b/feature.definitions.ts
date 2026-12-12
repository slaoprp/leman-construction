import { FeatureDefinition } from '../../apps/api/app/core/feature-flags/feature.types'

export const features: Record<string, FeatureDefinition> = {
  advanced_pdf: {
    name: 'advanced_pdf',
    defaultEnabled: false,
  },
  beta_dashboard: {
    name: 'beta_dashboard',
    defaultEnabled: false,
  },
  audit_log: {
    name: 'audit_log',
    defaultEnabled: true,
  },
  sso_login: {
    name: 'sso_login',
    defaultEnabled: false,
  },
  api_keys: {
    name: 'api_keys',
    defaultEnabled: true,
  },
}
