export interface TenantQuotaCapability {
  limit: number | null
  remaining: number | null
  mode: 'soft' | 'hard'
  metric: string
}

export interface TenantCapabilities {
  tenantId: string
  planId: string
  modules: string[]
  features: Record<string, boolean>
  quotas: Record<string, TenantQuotaCapability>
}
