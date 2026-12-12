import fs from 'fs'
import path from 'path'

const args = process.argv.slice(2)
const title = args.join(' ')

if (!title) {
  console.error('Usage: ts-node scripts/generate-adr.ts <Title of Decision>')
  process.exit(1)
}

const date = new Date().toISOString().split('T')[0]
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const filename = `${date}-${slug}.md`
const filePath = path.join(process.cwd(), 'docs/adr', filename)

const content = `# ADR: ${title}

## Status
Accepted

## Context
What is the issue that we're seeing that is motivating this decision or change?

## Decision
What is the change that we're proposing and/or doing?

## Consequences
What becomes easier or more difficult to do and any risks introduced by this change?
`

fs.writeFileSync(filePath, content)
console.log(`✅ Created ADR: ${filePath}`)
