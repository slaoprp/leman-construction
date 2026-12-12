import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import ts from 'typescript'

/**
 * TDD ENFORCER V2 (Hardened)
 * - Prevents empty/trivial tests
 * - Enforces minimum assertion count
 * - Detects test deletions
 * - Monitors implementation-to-test ratio
 */

const ROOT = process.cwd()
const RATIO_LIMIT = 3 // 3:1 lines ratio

/**
 * Ce qu'on examine : l'index au pre-commit, la branche entière en CI.
 *
 * Au pre-commit, `--cached` est le bon périmètre : ce qui va être commité.
 * En intégration continue, RIEN n'est indexé — le contrôle ne voyait donc
 * aucun fichier et passait à vide, en affichant fièrement son succès. Un
 * garde-fou incapable d'échouer est une décoration : il occupe une ligne dans
 * le rapport et ne protège rien.
 *
 * `TDD_BASE_REF` donne la référence à laquelle se comparer (typiquement
 * `origin/main`). Les trois points comptent : on veut ce que la branche a
 * ajouté depuis son point de départ, pas ce qui a bougé sur la base entre
 * temps.
 */
function getGitDiff() {
  const base = process.env.TDD_BASE_REF
  const range = base ? `${base}...HEAD` : '--cached'
  if (base) console.log(`   périmètre : ${base}...HEAD`)
  /*
   * `--diff-filter=d` écarte les fichiers SUPPRIMÉS.
   *
   * Sans lui, un simple renommage — que git présente comme une suppression
   * suivie d'un ajout — faisait lire l'ancien chemin, qui n'existe plus. Le
   * fichier lu était vide, donc « sans assertion », et le garde-fou refusait le
   * commit en accusant un test parfaitement valide d'être creux. Un garde-fou
   * qui se déclenche sur un renommage apprend à être contourné.
   */
  const staged = execSync(`git diff ${range} --name-only --diff-filter=d`).toString().trim().split('\n').filter(Boolean)
  const stats = execSync(`git diff ${range} --numstat`).toString().trim().split('\n').filter(Boolean)
  
  const diffMap: Record<string, { added: number, deleted: number }> = {}
  stats.forEach(line => {
    const [added, deleted, file] = line.split('\t')
    diffMap[file] = { added: parseInt(added) || 0, deleted: parseInt(deleted) || 0 }
  })

  return { staged, diffMap }
}

function isTrivial(node: ts.Node): boolean {
  // Check for expect(true).toBe(true), expect(1).toBe(1), etc.
  if (ts.isCallExpression(node)) {
    const text = node.getText()
    if (text.includes('expect(true).toBe(true)') || 
        text.includes('expect(false).toBe(false)') ||
        text.includes('expect(1).toBe(1)')) {
      return true
    }
  }
  return false
}

/**
 * Combien de cas de test une source déclare.
 *
 * On compte les `it(` et `test(`, pas les lignes. La version d'origine
 * signalait une régression dès qu'un fichier de test perdait plus de lignes
 * qu'il n'en gagnait — ce qui accuse une mise en forme, un argument retiré d'un
 * constructeur, une simplification. Un garde-fou qui crie au loup finit ignoré,
 * et c'est alors la vraie suppression de test qui passe.
 *
 * Ce qu'on veut empêcher est précis : rendre une suite verte en retirant ce
 * qu'elle affirmait. Ça se compte en cas, pas en lignes.
 */
function countCases(source: string, label: string): number {
  const file = ts.createSourceFile(label, source, ts.ScriptTarget.Latest, true)
  let cases = 0
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText()
      if (name === 'it' || name === 'test' || name === 'it.each' || name === 'test.each') cases += 1
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return cases
}

/** La version d'un fichier avant la modification, ou '' s'il n'existait pas. */
function previousSource(filePath: string): string {
  const base = process.env.TDD_BASE_REF
  const ref = base ? `${base}:${filePath}` : `:0:${filePath}`.replace(':0:', 'HEAD:')
  try {
    return execSync(`git show ${ref}`, { stdio: ['pipe', 'pipe', 'ignore'] }).toString()
  } catch {
    return ''
  }
}

function analyzeTestFile(filePath: string): { assertions: number, trivial: number } {
  if (!fs.existsSync(filePath)) return { assertions: 0, trivial: 0 }
  const content = fs.readFileSync(filePath, 'utf-8')
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true)
  
  let assertions = 0
  let trivial = 0

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const expr = node.expression.getText()
      if (expr.includes('expect') || expr.includes('assert')) {
        assertions++
        if (isTrivial(node)) trivial++
      }
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return { assertions, trivial }
}

function enforce() {
  console.log('🔍 Running Hardened TDD Enforcement...')
  
  const { staged, diffMap } = getGitDiff()
  const coreFiles = staged.filter(f => f.startsWith('apps/api/app/core/') && f.endsWith('.ts'))
  /*
   * TOUS les tests du backend, pas seulement `tests/core/`.
   *
   * La portée restreinte laissait `tests/integration-adonis/`,
   * `tests/controllers/` et `tests/infrastructure/` hors surveillance — et
   * c'est exactement là qu'un `expect(true).toBe(true)` a vécu, dans un dossier
   * que la configuration de vitest excluait par ailleurs. Deux filets, un trou
   * au même endroit.
   */
  const testFiles = staged.filter(f => f.startsWith('apps/api/tests/') && f.endsWith('.test.ts'))

  let totalCoreAdded = 0
  let totalTestAdded = 0
  let errors: string[] = []

  // 1. Detect Test Deletions — en cas de test, pas en lignes.
  for (const testFile of testFiles) {
    const before = previousSource(testFile)
    if (!before) continue // fichier nouveau : rien à perdre
    const full = path.join(ROOT, testFile)
    const after = fs.existsSync(full) ? fs.readFileSync(full, 'utf-8') : ''
    const was = countCases(before, testFile)
    const now = countCases(after, testFile)
    if (now < was) {
      errors.push(
        `❌ [REGRESSION] ${testFile} passe de ${was} à ${now} cas de test. ` +
          `Rendre une suite verte en retirant ce qu'elle affirmait n'est pas la rendre verte.`
      )
    }
  }

  // 2. Analyze Test Content
  for (const testFile of testFiles) {
    const fullPath = path.join(ROOT, testFile)
    const { assertions, trivial } = analyzeTestFile(fullPath)
    
    if (assertions === 0) {
      errors.push(`❌ [FAKE TEST] ${testFile} contains NO assertions.`)
    } else if (assertions === trivial) {
      errors.push(`❌ [TRIVIAL TEST] ${testFile} contains only trivial assertions (e.g., expect(true).toBe(true)).`)
    }
    
    totalTestAdded += diffMap[testFile]?.added || 0
  }

  // 3. Check Ratio
  for (const coreFile of coreFiles) {
    totalCoreAdded += diffMap[coreFile]?.added || 0
  }

  if (totalCoreAdded > 50 && totalTestAdded < (totalCoreAdded / RATIO_LIMIT)) {
    errors.push(`❌ [RATIO VIOLATION] High implementation volume (${totalCoreAdded} lines) without proportional tests (${totalTestAdded} lines). Ratio limit is 1:${RATIO_LIMIT}.`)
  }

  // 4. Missing Tests for New Files
  for (const coreFile of coreFiles) {
    if (diffMap[coreFile]?.added > 10 && !coreFile.includes('ports/')) {
        const baseName = path.basename(coreFile, '.ts')
        const hasTest = testFiles.some(tf => tf.includes(baseName))
        if (!hasTest) {
            errors.push(`❌ [MISSING TEST] New core logic "${coreFile}" has no corresponding test in this commit.`)
        }
    }
  }

  if (errors.length > 0) {
    console.error('\n🚩 TDD ENFORCEMENT FAILED:\n')
    errors.forEach(e => console.error(e))
    process.exit(1)
  }

  console.log('✅ TDD Enforcement Passed (Non-trivial, No regression, Good ratio)\n')
}

enforce()
