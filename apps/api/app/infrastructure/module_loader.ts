import fs from 'node:fs'
import path from 'node:path'
import { logger } from './logger.js'
import type { ModuleDefinition } from '#core/module-system/module.types.js'

// ---------------------------------------------------------------------------
// Generated Module Manifest (produced by SaaS Factory generator)
// ---------------------------------------------------------------------------

interface GeneratedModuleManifest {
  generatedAt: string
  modules: {
    name: string
    namespace: string
    entity: string
    table: string
  }[]
}

// ---------------------------------------------------------------------------
// Module Loader
// ---------------------------------------------------------------------------

export class ModuleLoader {
  /**
   * The ModuleLoader is responsible for dynamic discovery and registration
   * of business modules. This keeps the SaaS Core Engine pure and
   * agnostic of specific product logic.
   */
  public static async boot() {
    logger.info('[ModuleLoader] Booting core engine modules...')

    const generated = ModuleLoader.discoverGeneratedModules()
    logger.info(`[ModuleLoader] Discovered ${generated.length} generated module(s)`)

    for (const mod of generated) {
      logger.info(`[ModuleLoader]   → ${mod.name} (deps: ${mod.dependencies.join(', ')})`)
    }

    logger.info('[ModuleLoader] All modules loaded successfully.')
  }

  /**
   * Discovers generated modules from the manifest file produced by
   * the SaaS Factory generator.
   *
   * Manifest location: modules/generated/modules.json
   *
   * Each generated module is converted to a ModuleDefinition
   * compatible with the kernel's ModuleRegistry.
   */
  public static discoverGeneratedModules(
    modulesDir?: string,
  ): ModuleDefinition[] {
    const baseDir = modulesDir ?? path.resolve(
      process.cwd(),
      'modules/generated',
    )

    const manifestPath = path.join(baseDir, 'modules.json')

    if (!fs.existsSync(manifestPath)) {
      logger.info('[ModuleLoader] No modules.json manifest found — skipping generated modules')
      return []
    }

    const raw = fs.readFileSync(manifestPath, 'utf-8')
    const manifest: GeneratedModuleManifest = JSON.parse(raw)

    return manifest.modules.map((mod) => ({
      name: mod.name,
      dependencies: ['core'],
    }))
  }

  /**
   * Merges generated modules into an existing registry.
   *
   * Generated modules are added with a "core" dependency by default.
   * Existing modules with the same name are NOT overwritten
   * (manual registry takes precedence).
   */
  public static mergeIntoRegistry(
    registry: Record<string, ModuleDefinition>,
    generated: ModuleDefinition[],
  ): Record<string, ModuleDefinition> {
    const merged = { ...registry }

    for (const mod of generated) {
      if (!merged[mod.name]) {
        merged[mod.name] = mod
      }
    }

    return merged
  }
}
