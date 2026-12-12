import { describe, it, expect } from 'vitest'
import { z } from 'zod'
import type {
  McpTool,
  McpToolContext,
  McpToolResult,
} from '#core/mcp/mcp.tool.types'

describe('MCP tool types', () => {
  it('describes a tool whose handler delegates with a context', async () => {
    const tool: McpTool = {
      name: 'kernel.sample',
      description: 'sample',
      inputShape: { value: z.string() },
      async handler(input, ctx) {
        return { data: { value: input.value, tenant: ctx.tenantId } }
      },
    }

    const ctx: McpToolContext = { tenantId: 't1' }
    const result: McpToolResult = await tool.handler({ value: 'x' }, ctx)

    expect(tool.name).toBe('kernel.sample')
    expect(result.data).toEqual({ value: 'x', tenant: 't1' })
    expect(result.isError).toBeUndefined()
  })

  it('allows an error result', () => {
    const result: McpToolResult = { data: { error: 'boom' }, isError: true }
    expect(result.isError).toBe(true)
  })
})
