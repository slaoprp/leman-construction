import { ModuleDefinition } from '../../apps/api/app/core/module-system/module.types'

export const modules: Record<string, ModuleDefinition> = {
  core: {
    name: 'core',
    dependencies: [],
  },
  advanced_pdf: {
    name: 'advanced_pdf',
    dependencies: ['core'],
  },
  api_access: {
    name: 'api_access',
    dependencies: ['core'],
  },
}
