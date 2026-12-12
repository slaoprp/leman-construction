#!/usr/bin/env node
// Strip demo modules from saas-blueprint.
//
// Reads `.blueprint-demo.yaml` and for each declared demo:
//   1. removes its directories (recursive),
//   2. removes sentinel blocks `// <demo-name>` ... `// </demo-name>` from
//      patched files (lines included),
//   3. re-activates `// <after-strip-demo>` ... `// </after-strip-demo>`
//      blocks by uncommenting their inner lines (and removes the markers).
//
// Idempotent: re-running is a no-op (logs what's already absent).
//
// Usage:
//   node --experimental-default-type=module scripts/strip-demo.mjs [--dry-run] [--demo=<name>]
//   pnpm strip:demo [-- --dry-run] [-- --demo=<name>]

import { readFileSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const MANIFEST = resolve(REPO_ROOT, '.blueprint-demo.yaml')

const args = process.argv.slice(2)
const DRY_RUN = args.includes('--dry-run')
const DEMO_FILTER = (() => {
  const flag = args.find((a) => a.startsWith('--demo='))
  return flag ? flag.slice('--demo='.length) : null
})()

/**
 * Minimal YAML parser tailored to .blueprint-demo.yaml.
 * Avoids a dependency for this single use. Supports:
 *   - top-level `demos:` array,
 *   - each item with `name`, `sentinel`, `paths` (list), `patches` (list),
 *     `description` (folded block scalar `>`).
 */
function parseManifest(src) {
  const demos = []
  const lines = src.split('\n')
  let current = null
  let listKey = null
  let inDescription = false
  let descLines = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const line = raw.replace(/\r$/, '')
    if (line.trim() === '' || line.trim().startsWith('#')) {
      if (inDescription && line.trim() === '') {
        if (current) current.description = descLines.join(' ').trim()
        inDescription = false
        descLines = []
      }
      continue
    }
    const m = line.match(/^(\s*)(.*)$/)
    const indent = m[1].length
    const content = m[2]

    if (indent === 0 && content === 'demos:') continue

    if (indent === 2 && content.startsWith('- name:')) {
      if (inDescription && current) {
        current.description = descLines.join(' ').trim()
        inDescription = false
        descLines = []
      }
      if (current) demos.push(current)
      current = {
        name: content.slice('- name:'.length).trim(),
        sentinel: null,
        paths: [],
        patches: [],
        description: '',
      }
      listKey = null
      continue
    }
    if (!current) continue

    if (indent === 4) {
      if (inDescription) {
        current.description = descLines.join(' ').trim()
        inDescription = false
        descLines = []
      }
      if (content.startsWith('sentinel:')) {
        current.sentinel = content.slice('sentinel:'.length).trim()
        listKey = null
      } else if (content.startsWith('description:')) {
        const rest = content.slice('description:'.length).trim()
        if (rest === '>' || rest === '') {
          inDescription = true
          descLines = []
        } else {
          current.description = rest
        }
        listKey = null
      } else if (content === 'paths:') {
        listKey = 'paths'
      } else if (content === 'patches:') {
        listKey = 'patches'
      }
      continue
    }

    if (indent >= 6 && content.startsWith('- ') && listKey) {
      current[listKey].push(content.slice(2).trim())
      continue
    }

    if (inDescription && indent >= 6) {
      descLines.push(content.trim())
    }
  }
  if (inDescription && current) {
    current.description = descLines.join(' ').trim()
  }
  if (current) demos.push(current)
  return demos
}

/**
 * Process a file's sentinel blocks for a given demo name.
 * Removes `<demo-name>...</demo-name>` blocks (inclusive of markers).
 * Re-activates `<after-strip-demo>...</after-strip-demo>` by uncommenting
 * lines inside (and removes the markers themselves).
 */
function applyPatches(filePath, demoName) {
  if (!existsSync(filePath)) return { changed: false, reason: 'missing' }
  const original = readFileSync(filePath, 'utf8')
  const lines = original.split('\n')
  const out = []

  let removingDemoBlock = false
  let activatingFallback = false

  // IMPORTANT: only match markers that are on a comment line (`// <name>`),
  // not the same string appearing inside a JSDoc body or a template literal.
  // Anchors:
  //   ^\s* — optional leading whitespace
  //   // ?\s* — comment prefix
  //   <name> at end of line (allow trailing space)
  const openDemo = new RegExp(`^\\s*//\\s*<${demoName}>\\s*$`)
  const closeDemo = new RegExp(`^\\s*//\\s*</${demoName}>\\s*$`)
  const openFallback = /^\s*\/\/\s*<after-strip-demo>\s*$/
  const closeFallback = /^\s*\/\/\s*<\/after-strip-demo>\s*$/

  for (const line of lines) {
    if (removingDemoBlock) {
      if (closeDemo.test(line)) removingDemoBlock = false
      continue
    }
    if (activatingFallback) {
      if (closeFallback.test(line)) {
        activatingFallback = false
        continue
      }
      // Uncomment: strip leading "// " (with optional spaces before).
      const uncommented = line.replace(/^(\s*)\/\/ ?/, '$1')
      out.push(uncommented)
      continue
    }
    if (openDemo.test(line)) {
      removingDemoBlock = true
      continue
    }
    if (openFallback.test(line)) {
      activatingFallback = true
      continue
    }
    out.push(line)
  }

  const next = out.join('\n')
  if (next === original) return { changed: false, reason: 'noop' }
  return { changed: true, content: next }
}

/** Removes a path (file or directory). Idempotent. */
function removePath(p) {
  if (!existsSync(p)) return { removed: false, reason: 'missing' }
  const isDir = statSync(p).isDirectory()
  if (DRY_RUN) {
    return { removed: true, reason: isDir ? 'dir' : 'file', dryRun: true }
  }
  rmSync(p, { recursive: true, force: true })
  return { removed: true, reason: isDir ? 'dir' : 'file' }
}

function log(symbol, msg) {
  console.log(`  ${symbol} ${msg}`)
}

function main() {
  if (!existsSync(MANIFEST)) {
    console.error(`error: manifest not found: ${MANIFEST}`)
    process.exit(1)
  }
  const manifestSrc = readFileSync(MANIFEST, 'utf8')
  const demos = parseManifest(manifestSrc)
  if (demos.length === 0) {
    console.log('No demos declared in .blueprint-demo.yaml — nothing to strip.')
    return
  }

  const target = DEMO_FILTER
    ? demos.filter((d) => d.name === DEMO_FILTER)
    : demos
  if (DEMO_FILTER && target.length === 0) {
    console.error(`error: demo "${DEMO_FILTER}" not found in manifest`)
    process.exit(1)
  }

  console.log(
    `${DRY_RUN ? '[DRY RUN] ' : ''}stripping ${target.length} demo(s)…`
  )
  for (const demo of target) {
    console.log(`\n• ${demo.name}`)
    if (demo.description) console.log(`  ${demo.description}`)

    for (const rel of demo.paths) {
      const abs = resolve(REPO_ROOT, rel)
      const res = removePath(abs)
      if (res.removed) {
        log(DRY_RUN ? '·' : '✓', `${res.reason} removed${DRY_RUN ? ' (dry-run)' : ''}: ${rel}`)
      } else {
        log('·', `already absent: ${rel}`)
      }
    }

    for (const rel of demo.patches) {
      const abs = resolve(REPO_ROOT, rel)
      const res = applyPatches(abs, demo.sentinel ?? demo.name)
      if (!existsSync(abs)) {
        log('·', `file missing (skipped): ${rel}`)
        continue
      }
      if (!res.changed) {
        log('·', `no sentinels found (already clean): ${rel}`)
        continue
      }
      if (DRY_RUN) {
        log('·', `would patch (dry-run): ${rel}`)
      } else {
        writeFileSync(abs, res.content)
        log('✓', `patched: ${rel}`)
      }
    }
  }

  console.log(
    `\n${DRY_RUN ? '[DRY RUN] ' : ''}Done. Verify with:`
  )
  console.log('  pnpm typecheck')
  console.log('  pnpm test:unit')
  console.log('  pnpm test:apps:front')
  console.log(
    '\nFor a deeper cleanup (rebrand, seeds, vault, etc.), see DEMO-CLEANUP-PROMPT.md.'
  )
}

main()
