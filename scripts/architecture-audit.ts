import fs from 'fs'
import path from 'path'
import ts from 'typescript'
import { execSync } from 'child_process'

/**
 * ARCHITECTURE AUDIT V2 (Hardened)
 * - AST-based analysis (robust against whitespace/comments)
 * - Config-driven layers
 * - Circular dependency detection (DFS)
 * - Supports --diff mode
 */

const ROOT = process.cwd()
const BACKEND_DIR = path.join(ROOT, 'apps/api')
const CORE_DIR = path.join(BACKEND_DIR, 'app/core')
const INFRA_DIR = path.join(BACKEND_DIR, 'app/infrastructure')

/*
 * Le domaine des paquets partagés : ni framework d'interface, ni plateforme.
 * Porté de Diagflows (« frontend hexagonal ») : la frontière ne tenait que
 * côté serveur, et un `import { ref } from 'vue'` dans un cœur partagé
 * passait sans un mot.
 */
const SHARED_DOMAIN_DIRS = [
  path.join(ROOT, 'packages/shared/src'),
]
const UI_FRAMEWORKS = [
  'vue', 'vue-router', 'pinia', 'nuxt', '#app', '#imports',
  '@ionic/vue', '@ionic/core', '@tauri-apps/api', '@capacitor/core',
]

/* Les contrôleurs : ceux du noyau, et ceux des modules (`modules/<nom>/controller.ts`). */
function isController(filePath: string): boolean {
  return filePath.includes('/app/controllers/') || /\/modules\/[^/]+\/controller\.ts$/.test(filePath)
}

const CONFIG = {
  layers: {
    core: {
      path: CORE_DIR,
      forbidden: [
        '@adonisjs',
        'lucid',
        'stripe',
        'redis',
        'bullmq',
        'pg',
        '#infrastructure',
        '../infrastructure',
      ],
      allowRelativeOutOfLayer: false,
    },
    infrastructure: {
      path: INFRA_DIR,
      forbiddenCoreImports: (importPath: string) => {
        // Infrastructure can ONLY import .port or .types from core.
        // Tolerate a trailing .js or .ts suffix — required when consumers
        // run on NodeNext module resolution, which mandates the .js suffix
        // on relative + subpath imports even for .ts source files.
        if (importPath.startsWith('#core/') || importPath.includes('/app/core/')) {
          return !/\.(port|types)(\.(js|ts))?$/.test(importPath)
        }
        return false
      }
    }
  },
  crossDomain: [
    { from: 'metering', forbidden: ['billing'] },
    { from: 'billing', forbidden: ['metering'] },
    { from: 'feature-flags', forbidden: ['module-system'] },
    { from: 'module-system', forbidden: ['feature-flags'] },
  ]
}

// --- UTILS ---

function getStagedFiles(): string[] {
  try {
    const output = execSync('git diff --cached --name-only').toString().trim()
    return output ? output.split('\n').map(f => path.join(ROOT, f)) : []
  } catch {
    return []
  }
}

function resolveImport(sourceFile: string, importPath: string): string | null {
  // Simple resolution for # imports
  if (importPath.startsWith('#core/')) {
    return path.join(CORE_DIR, importPath.replace('#core/', '')) + '.ts'
  }
  if (importPath.startsWith('#infrastructure/')) {
    return path.join(INFRA_DIR, importPath.replace('#infrastructure/', '')) + '.ts'
  }
  
  if (importPath.startsWith('.')) {
    const resolved = path.resolve(path.dirname(sourceFile), importPath)
    if (fs.existsSync(resolved + '.ts')) return resolved + '.ts'
    if (fs.existsSync(resolved + '/index.ts')) return resolved + '/index.ts'
    if (fs.existsSync(resolved)) return resolved
  }
  
  return null
}

// --- AST AUDITOR ---

class ArchitectureAuditor {
  private errors: string[] = []
  private fileDependencies: Map<string, Set<string>> = new Map()

  auditFile(filePath: string) {
    if (!filePath.endsWith('.ts') || filePath.endsWith('.d.ts')) return
    const content = fs.readFileSync(filePath, 'utf-8')
    const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true)
    
    const deps = new Set<string>()

    const visit = (node: ts.Node) => {
      let importPath: string | null = null

      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        importPath = node.moduleSpecifier.text
      } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        importPath = node.moduleSpecifier.text
      } else if (ts.isCallExpression(node)) {
        if (ts.isIdentifier(node.expression) && node.expression.text === 'require' && node.arguments.length > 0 && ts.isStringLiteral(node.arguments[0])) {
          importPath = (node.arguments[0] as ts.StringLiteral).text
        } else if (node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments.length > 0 && ts.isStringLiteral(node.arguments[0])) {
          importPath = (node.arguments[0] as ts.StringLiteral).text
        }
      }

      if (importPath) {
        this.checkViolations(filePath, importPath)
        const resolved = resolveImport(filePath, importPath)
        if (resolved) deps.add(resolved)
      }

      ts.forEachChild(node, visit)
    }

    visit(sourceFile)
    this.fileDependencies.set(filePath, deps)
    
    // Additional check for Ports: must be interfaces/types only
    if (filePath.includes('/core/ports/') || filePath.endsWith('.port.ts')) {
      this.checkPortPurity(sourceFile, filePath)
    }

    if (isController(filePath)) this.checkRefusalContract(sourceFile, filePath)
  }

  /**
   * Tout refus porte un code lisible par la machine.
   *
   * Porté de Diagflows, où les 142 réponses d'erreur s'y conformaient déjà :
   * sans code, un client ne peut que replier sur « Erreur 429 », et une limite
   * que personne ne comprend se lit comme une panne. Ici la règle a trouvé
   * des refus sans code ; ils ont été corrigés dans le même commit.
   */
  private checkRefusalContract(sourceFile: ts.SourceFile, filePath: string) {
    const REFUSAL_METHODS = new Set([
      'badRequest', 'unauthorized', 'forbidden', 'notFound', 'conflict',
      'tooManyRequests', 'internalServerError', 'unprocessableEntity',
    ])
    const CODE_KEYS = new Set(['error', 'reason', 'code'])

    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
        const method = node.expression.name.text
        const isRefusal = REFUSAL_METHODS.has(method)
        /* `response.status(4xx).send({…})` dit la même chose autrement. */
        const isFailedSend =
          method === 'send' &&
          /\.status\(\s*[45][0-9][0-9]\s*\)$/.test(node.expression.expression.getText())

        if (isRefusal || isFailedSend) {
          const payload = node.arguments[0]
          const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1
          if (!payload) {
            this.errors.push(`❌ [REFUSAL CONTRACT] Error response without a body: ${filePath}:${line}`)
          } else if (ts.isObjectLiteralExpression(payload)) {
            const keys = payload.properties
              .map((property) => property.name?.getText().replace(/['"]/g, ''))
              .filter(Boolean) as string[]
            /* Un `...spread` peut porter le code : on ne peut pas le lire, on ne
               conclut donc pas — mieux vaut un trou connu qu'un faux positif. */
            const spread = payload.properties.some((property) => ts.isSpreadAssignment(property))
            if (!spread && !keys.some((key) => CODE_KEYS.has(key))) {
              this.errors.push(
                `❌ [REFUSAL CONTRACT] Error response without a machine-readable code (error/reason/code): ${filePath}:${line}`
              )
            }
          }
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
  }

  private checkViolations(filePath: string, importPath: string) {
    // 1. Core purity
    if (filePath.startsWith(CORE_DIR)) {
      for (const forbidden of CONFIG.layers.core.forbidden) {
        if (importPath === forbidden || importPath.startsWith(forbidden + '/')) {
          this.errors.push(`❌ [CORE PURITY] Forbidden import "${forbidden}" in ${filePath}`)
        }
      }
      
      // Fragile deep imports
      if (importPath.startsWith('../../../')) {
        this.errors.push(`❌ [CORE PURITY] Fragile deep relative import "${importPath}" in ${filePath}`)
      }
    }

    // 2. Infra boundary
    if (filePath.startsWith(INFRA_DIR)) {
      if (CONFIG.layers.infrastructure.forbiddenCoreImports(importPath)) {
        this.errors.push(`❌ [INFRA BOUNDARY] Infrastructure can only import .port or .types from Core. Found: "${importPath}" in ${filePath}`)
      }
    }

    /*
     * 2 bis. Un import d'alias porte son extension.
     *
     * Panne vécue sur Diagflows le 2026-09-07 : `import env from '#start/env'`
     * sans `.js`. TypeScript le résout, le build compile, et à l'exécution Node
     * ESM répond « Cannot find module » — 500 sur toutes les routes. Le build
     * COMPILE, il n'EXÉCUTE pas. Les tests ne partent pas dans l'image : ils
     * sont exemptés.
     */
    const shipped = !filePath.includes('/tests/') && !filePath.endsWith('.test.ts')
    if (shipped && importPath.startsWith('#') && !importPath.endsWith('.js') && importPath.includes('/')) {
      this.errors.push(
        `❌ [ESM RESOLUTION] Import d'alias sans extension « ${importPath} » dans ${filePath} — ` +
          `TypeScript le résout, Node ESM non. Ajouter « .js ».`
      )
    }

    // 2 ter. Le domaine partagé ne connaît aucun framework d'interface.
    if (SHARED_DOMAIN_DIRS.some((dir) => filePath.startsWith(dir))) {
      for (const framework of UI_FRAMEWORKS) {
        if (importPath === framework || importPath.startsWith(framework + '/')) {
          this.errors.push(`❌ [DOMAIN PURITY] Framework import "${importPath}" in ${filePath}`)
        }
      }
    }

    // 3. Cross-domain
    for (const rule of CONFIG.crossDomain) {
      if (filePath.includes(`/core/${rule.from}/`)) {
        for (const forbidden of rule.forbidden) {
          if (importPath.includes(`/${forbidden}/`) || importPath.startsWith(`#core/${forbidden}`)) {
            this.errors.push(`❌ [CROSS-DOMAIN] ${rule.from} cannot import ${forbidden}. Found in ${filePath}`)
          }
        }
      }
    }
  }

  private checkPortPurity(sourceFile: ts.SourceFile, filePath: string) {
    let hasImplementation = false
    
    ts.forEachChild(sourceFile, node => {
      if (ts.isClassDeclaration(node)) hasImplementation = true
      if (ts.isFunctionDeclaration(node) && node.body) hasImplementation = true
    })

    if (hasImplementation) {
      this.errors.push(`❌ [PORT PURITY] Port file contains implementation logic: ${filePath}`)
    }
  }

  checkCircularDependencies() {
    const visited = new Set<string>()
    const recStack = new Set<string>()

    const detect = (file: string, pathStack: string[]) => {
      visited.add(file)
      recStack.add(file)
      
      const deps = this.fileDependencies.get(file)
      if (deps) {
        for (const dep of deps) {
          if (!visited.has(dep)) {
            if (detect(dep, [...pathStack, file])) return true
          } else if (recStack.has(dep)) {
            this.errors.push(`❌ [CIRCULAR] Detected: ${pathStack.join(' -> ')} -> ${file} -> ${dep}`)
            return true
          }
        }
      }

      recStack.delete(file)
      return false
    }

    for (const file of this.fileDependencies.keys()) {
      if (!visited.has(file)) {
        detect(file, [])
      }
    }
  }

  report() {
    if (this.errors.length > 0) {
      console.error('\n🚩 ARCHITECTURE VIOLATIONS FOUND:\n')
      this.errors.forEach(err => console.error(err))
      process.exit(1)
    } else {
      console.log('\n✅ ARCHITECTURE IS STRICT & CLEAN\n')
    }
  }
}

// --- MAIN ---

async function run() {
  const isDiffMode = process.argv.includes('--diff')
  const auditor = new ArchitectureAuditor()

  const filesToAudit = isDiffMode
    ? getStagedFiles()
    : [BACKEND_DIR, ...SHARED_DOMAIN_DIRS].flatMap((dir) => (fs.existsSync(dir) ? getAllFiles(dir) : []))

  console.log(`🔍 Auditing ${filesToAudit.length} files...${isDiffMode ? ' (Diff Mode)' : ''}`)

  filesToAudit.forEach(f => auditor.auditFile(f))
  
  if (!isDiffMode) {
    auditor.checkCircularDependencies()
  }

  auditor.report()
}

/*
 * Dossiers sans intérêt pour l'audit — et sur lesquels il n'a aucune prise.
 * Sans cette liste, il lisait `apps/api/node_modules` (3 719 fichiers, dont
 * des paquets tiers) et mourait sur le premier lien symbolique orphelin :
 * le pré-commit tombait pour un `pnpm add` sans rapport.
 */
const SKIPPED_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', '.nuxt', '.output', 'target'])

function getAllFiles(dir: string): string[] {
  let results: string[] = []
  const list = fs.readdirSync(dir)
  list.forEach(entry => {
    if (SKIPPED_DIRS.has(entry)) return
    const file = path.join(dir, entry)
    const stat = fs.statSync(file)
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllFiles(file))
    } else if (file.endsWith('.ts')) {
      results.push(file)
    }
  })
  return results
}

run().catch(err => {
  console.error('Fatal error during audit:', err)
  process.exit(1)
})