import { describe, it, expect } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { buildMcpServer } from '#infrastructure/mcp/mcp.server.factory.js'
import { createKernelTools } from '#core/mcp/kernel.tools.js'
import type { PlanDefinition } from '#core/plan_engine/plan.types.js'

const free: PlanDefinition = { name: 'free', metering: { api_request: { included: 1000 } } }

function fakeDeps() {
  return {
    planRegistry: { get: () => free, list: () => [free] },
    remainingQuota: {
      getRemaining: async () => ({ limit: 1000, remaining: 7, mode: 'hard' as const }),
    },
    featureFlags: { isEnabled: async () => true },
    usageReader: { getCurrentMonthlyUsage: async () => 123 },
  }
}

/** Connect an SDK client to a freshly built kernel server over in-memory pipes. */
async function connect(tenantId?: string) {
  const server = buildMcpServer(createKernelTools(fakeDeps()), { tenantId })
  const client = new Client({ name: 'test-client', version: '1.0.0' })
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)])
  return { client, server }
}

describe('MCP kernel server (in-memory transport)', () => {
  it('lists every kernel tool over the protocol', async () => {
    const { client } = await connect('t1')
    const { tools } = await client.listTools()
    const names = tools.map((t) => t.name)
    expect(names).toContain('kernel.plan.list')
    expect(names).toContain('kernel.quota.remaining')
    expect(names).toContain('kernel.feature.isEnabled')
  })

  it('calls a tool and returns structured content', async () => {
    const { client } = await connect('t1')
    const res = await client.callTool({ name: 'kernel.plan.list', arguments: {} })
    expect(res.isError).toBeFalsy()
    expect(res.structuredContent).toEqual({ plans: [free] })
  })

  it('injects the tenant context from the transport into the handler', async () => {
    const { client } = await connect('tenant-xyz')
    const res = await client.callTool({
      name: 'kernel.quota.remaining',
      arguments: { metric: 'api_request' },
    })
    expect(res.isError).toBeFalsy()
    expect(res.structuredContent).toEqual({ limit: 1000, remaining: 7, mode: 'hard' })
  })

  it('surfaces a tool error (missing tenant) as an MCP error result', async () => {
    const { client } = await connect(undefined) // no tenant
    const res = await client.callTool({
      name: 'kernel.quota.remaining',
      arguments: { metric: 'api_request' },
    })
    expect(res.isError).toBe(true)
  })

  it('reports not-implemented tools as error results', async () => {
    const { client } = await connect('t1')
    const res = await client.callTool({ name: 'kernel.auth.whoami', arguments: {} })
    expect(res.isError).toBe(true)
  })
})
