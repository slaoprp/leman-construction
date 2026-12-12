import 'reflect-metadata'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { Ignitor } from '@adonisjs/core'

/**
 * stdio entry point for the kernel MCP server.
 *
 * Boots the AdonisJS application (so Lucid/Redis adapters used by the kernel
 * tools are live) WITHOUT starting the HTTP server, then serves MCP over
 * stdin/stdout. Single-tenant: the tenant is read from `MCP_TENANT_ID`.
 *
 * Note: the MCP protocol owns stdout — keep application logs on stderr.
 */
const __dirname = dirname(fileURLToPath(import.meta.url))
try {
  process.loadEnvFile(resolve(__dirname, '../../../.env'))
} catch {
  // Silencieux — vars depuis l'host en CI/prod.
}

const ignitor = new Ignitor(new URL('../', import.meta.url), {
  importer: (filePath) => import(filePath),
})

try {
  const app = ignitor.createApp('console')
  await app.init()
  await app.boot()

  // Imported AFTER boot so the composition root resolves live adapters.
  const { createKernelMcpServer } = await import('#start/mcp.js')
  const { connectStdio } = await import('#infrastructure/mcp/stdio.transport.js')

  const server = createKernelMcpServer({ tenantId: process.env.MCP_TENANT_ID })
  await connectStdio(server)
  // Logs must go to stderr — stdout is owned by the MCP protocol.
  process.stderr.write('[mcp] kernel MCP server ready on stdio\n')
} catch (error) {
  const { inspect } = await import('node:util')
  process.stderr.write(`[mcp] failed to start: ${inspect(error, { depth: 4 })}\n`)
  process.exit(1)
}
