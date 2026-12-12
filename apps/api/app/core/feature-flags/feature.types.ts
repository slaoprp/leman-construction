export type FeatureName = string

export type RolloutStrategy =
  | { type: 'global'; isEnabled: boolean }
  | { type: 'tenant'; tenantIds: string[] }
  | { type: 'percentage'; percentage: number }
  | { type: 'plan'; plans: string[] }

export interface FeatureDefinition {
  name: FeatureName
  isEnabledByDefault: boolean
}
