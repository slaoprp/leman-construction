import { ModuleRegistry } from './module.registry.js'
import { ModuleResolverParams } from './module.types.js'

export class ModuleResolver {
  public isEnabled(params: ModuleResolverParams): boolean {
    const { module, planModules } = params

    const definition = ModuleRegistry[module]

    if (!definition) {
      return false
    }

    // Module must be explicitly enabled in plan
    if (!planModules.includes(module)) {
      return false
    }

    // Validate dependencies
    for (const dependency of definition.dependencies) {
      if (!planModules.includes(dependency)) {
        return false
      }
    }

    return true
  }
}
