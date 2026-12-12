import { ModuleDefinition } from '../../apps/api/app/core/module-system/module.types'

export const modules: Record<string, ModuleDefinition> = {
  core: {
    name: 'core',
    dependencies: [],
  },
  crm: {
    name: 'crm',
    dependencies: ['core'],
  },
  reports: {
    name: 'reports',
    dependencies: ['core'],
  },
  api_access: {
    name: 'api_access',
    dependencies: ['core'],
  },
  audit: {
    name: 'audit',
    dependencies: ['core'],
    requiredPlanCapabilities: ['audit'],
  },
  custom_worker: {
    name: 'custom_worker',
    dependencies: ['core'],
    requiredPlanCapabilities: ['custom_worker'],
  },
}
