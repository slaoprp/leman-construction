import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { buildMcpServer } from '#infrastructure/mcp/mcp.server.factory.js'
import { handleStreamableHttp } from '#infrastructure/mcp/http.transport.js'
import { createKernelTools } from '#core/mcp/kernel.tools.js'
import type { PlanDefinition } from '#core/plan_engine/plan.types.js'

const free: PlanDefinition = { name: 'free', metering: { api_request: { included: 500 } } }

function fakeDeps() {
  return {
    planRegistry: { get: () => free, list: () => [free] },
    remainingQuota: {
      getRemaining: async (p: { tenantId: string }) => ({
        limit: 500,
        remaining: p.tenantId === 'acme' ? 3 : 0,
        mode: 'hard' as const,
      }),
    },
    featureFlags: { isEnabled: async () => true },
    usageReader: { getCurrentMonthlyUsage: async () => 5 },
  }
}

/**
 * Minimal raw Node HTTP server mirroring what McpController does: resolve the
 * tenant from `x-tenant-id`, build a per-request kernel server, delegate to the
 * Streamable HTTP transport. Proves the HTTP wiring end-to-end without booting
 * AdonisJS (DB/Redis-free).
 */
let server: Server
let baseUrl: URL

beforeAll(async () => {
  server = createServer(async (req, res) => {
    const tenantId = (req.headers['x-tenant-id'] as string | undefined) ?? undefined
    const mcp = buildMcpServer(createKernelTools(fakeDeps()), { tenantId })
    await handleStreamableHttp(mcp, req, res)
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  baseUrl = new URL(`http://127.0.0.1:${port}/mcp`)
})

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()))
})

async function connect(tenantId?: string) {
  const client = new Client({ name: 'http-test-client', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(baseUrl, {
    requestInit: tenantId ? { headers: { 'x-tenant-id': tenantId } } : undefined,
  })
  await client.connect(transport)
  return client
}

describe('MCP kernel server over Streamable HTTP', () => {
  it('completes initialize + tools/list over real HTTP', async () => {
    const client = await connect('acme')
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name)).toContain('kernel.quota.remaining')
    await client.close()
  })

  it('injects the per-request tenant header into the tool context', async () => {
    const client = await connect('acme')
    const res = await client.callTool({
      name: 'kernel.quota.remaining',
      arguments: { metric: 'api_request' },
    })
    expect(res.isError).toBeFalsy()
    expect(res.structuredContent).toEqual({ limit: 500, remaining: 3, mode: 'hard' })
    await client.close()
  })

  it('errors when the tenant header is absent', async () => {
    const client = await connect(undefined)
    const res = await client.callTool({
      name: 'kernel.quota.remaining',
      arguments: { metric: 'api_request' },
    })
    expect(res.isError).toBe(true)
    await client.close()
  })
})
