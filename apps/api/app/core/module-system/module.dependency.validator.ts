import { ModuleDefinition } from './module.types.js'

export class ModuleDependencyValidator {
  public validate(modules: ModuleDefinition[]): void {
    const activeModuleNames = new Set(modules.map(m => m.name))

    for (const module of modules) {
      for (const dependency of module.dependencies) {
        if (!activeModuleNames.has(dependency)) {
          throw new Error(`Module ${module.name} requires missing dependency: ${dependency}`)
        }
      }
    }
  }
}
