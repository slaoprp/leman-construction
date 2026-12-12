import fs from 'fs'
import path from 'path'

const args = process.argv.slice(2)
const featureName = args[0]

if (!featureName) {
  console.error('Usage: ts-node scripts/generate-feature.ts <feature-name>')
  process.exit(1)
}

const ROOT = process.cwd()
const CORE_DIR = path.join(ROOT, 'apps/api/app/core', featureName)
const PORTS_DIR = path.join(ROOT, 'apps/api/app/core/ports')
const INFRA_DIR = path.join(ROOT, 'apps/api/app/infrastructure/adapters')
const TEST_CORE_DIR = path.join(ROOT, 'apps/api/tests/core')
const TEST_INFRA_DIR = path.join(ROOT, 'apps/api/tests/infrastructure')

// 1. Core Service
const serviceContent = `import { ${toPascalCase(featureName)}RepositoryPort } from '../ports/${featureName}.repository.port'
import { LoggerPort } from '../ports/logger.port'

export class ${toPascalCase(featureName)}Service {
  constructor(
    private repo: ${toPascalCase(featureName)}RepositoryPort,
    private logger: LoggerPort
  ) {}

  public async execute(data: any): Promise<void> {
    this.logger.info('Executing ${featureName} logic', { data })
    await this.repo.save(data)
  }
}
`

// 2. Port Interface
const portContent = `export interface ${toPascalCase(featureName)}RepositoryPort {
  save(data: any): Promise<void>
  findById(id: string): Promise<any | null>
}
`

// 3. Infrastructure Adapter (Lucid)
const adapterContent = `import { ${toPascalCase(featureName)}RepositoryPort } from '#core/ports/${featureName}.repository.port'
import db from '@adonisjs/lucid/services/db'

export class Lucid${toPascalCase(featureName)}Repository implements ${toPascalCase(featureName)}RepositoryPort {
  public async save(data: any): Promise<void> {
    await db.table('${featureName}s').insert(data)
  }

  public async findById(id: string): Promise<any | null> {
    return await db.from('${featureName}s').where('id', id).first()
  }
}
`

// 4. Core Test
const testCoreContent = `import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ${toPascalCase(featureName)}Service } from '#core/${featureName}/${featureName}.service'
import { ${toPascalCase(featureName)}RepositoryPort } from '#core/ports/${featureName}.repository.port'
import { LoggerPort } from '#core/ports/logger.port'

describe('${toPascalCase(featureName)}Service (Core)', () => {
  let mockRepo: ${toPascalCase(featureName)}RepositoryPort
  let mockLogger: LoggerPort

  beforeEach(() => {
    mockRepo = { save: vi.fn(), findById: vi.fn() }
    mockLogger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  })

  it('should execute logic and call repository', async () => {
    const service = new ${toPascalCase(featureName)}Service(mockRepo, mockLogger)
    await service.execute({ test: true })
    
    expect(mockLogger.info).toHaveBeenCalled()
    expect(mockRepo.save).toHaveBeenCalledWith({ test: true })
  })
})
`

// 5. Infra Test
const testInfraContent = `import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Lucid${toPascalCase(featureName)}Repository } from '#infrastructure/adapters/lucid_${featureName}_repository'

// Mock Adonis DB
vi.mock('@adonisjs/lucid/services/db', () => ({
  default: {
    table: vi.fn().mockReturnThis(),
    insert: vi.fn().mockResolvedValue(undefined),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    first: vi.fn().mockResolvedValue(null)
  }
}))

describe('Lucid${toPascalCase(featureName)}Repository (Infrastructure)', () => {
  it('should implement save method', async () => {
    const repo = new Lucid${toPascalCase(featureName)}Repository()
    await repo.save({ id: 1 })
    // No error indicates interface compilation success
    expect(true).toBe(true) 
  })
})
`


function toPascalCase(str: string) {
  return str.replace(/(\w)(\w*)/g, function(g0,g1,g2){return g1.toUpperCase() + g2.toLowerCase();}).replace(/[-_]/g, '');
}

function write(filePath: string, content: string) {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(filePath, content)
  console.log(`✅ Created: ${filePath}`)
}

console.log(`🏗 Generating Hexagonal Feature: ${featureName}\n`)

write(path.join(CORE_DIR, `${featureName}.service.ts`), serviceContent)
write(path.join(PORTS_DIR, `${featureName}.repository.port.ts`), portContent)
write(path.join(INFRA_DIR, `lucid_${featureName}_repository.ts`), adapterContent)
write(path.join(TEST_CORE_DIR, `${featureName}.service.test.ts`), testCoreContent)
write(path.join(TEST_INFRA_DIR, `lucid_${featureName}_repository.test.ts`), testInfraContent)

console.log('\n✨ Feature skeleton generated successfully!')
