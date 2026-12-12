export interface TenantUsageStat {
  metric: string
  used: number
}

export interface TenantQuotaStat {
  metric: string
  remaining: number
  limit: number | null
}

export interface TenantModuleStat {
  module: string
  isEnabled: boolean
}

export interface TenantDashboardStats {
  tenantId: string
  planId: string
  usage: TenantUsageStat[]
  quotas: TenantQuotaStat[]
  modules: TenantModuleStat[]
}
