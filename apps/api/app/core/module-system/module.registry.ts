import { ModuleDefinition } from './module.types.js'

export const ModuleRegistry: Record<string, ModuleDefinition> = {
  core: {
    name: 'core',
    dependencies: []
  },

  advanced_pdf: {
    name: 'advanced_pdf',
    dependencies: ['core']
  },

  api_access: {
    name: 'api_access',
    dependencies: ['core']
  }
}
