export type ModuleName = string

export interface ModuleDefinition {
  name: ModuleName
  dependencies: ModuleName[]
  requiredPlanCapabilities?: string[]
}

export interface ModuleResolverParams {
  module: ModuleName
  planModules: ModuleName[]
}
