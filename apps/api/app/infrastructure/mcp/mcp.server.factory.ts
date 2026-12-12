import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type {
  McpTool,
  McpToolContext,
} from '#core/mcp/mcp.tool.types.js'

/**
 * Infrastructure adapter: turns the transport-agnostic kernel tool registry
 * (pure core) into a wired `@modelcontextprotocol/sdk` server.
 *
 * Hexagonal boundary: this file may import the MCP SDK (infrastructure) and,
 * from core, ONLY `mcp.tool.types` (enforced by `pnpm audit:architecture`).
 *
 * The `ctx` (tenant) is captured at build time, so handlers stay
 * transport-agnostic. For per-request multi-tenancy, build one server per
 * request (HTTP); for stdio, build once with the dev tenant.
 */
export function buildMcpServer(tools: McpTool[], ctx: McpToolContext = {}): McpServer {
  const server = new McpServer({
    name: 'saas-blueprint-kernel',
    version: '1.0.0',
  })

  for (const tool of tools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputShape,
      },
      async (args: Record<string, unknown>) => {
        try {
          const result = await tool.handler(args ?? {}, ctx)
          return {
            content: [{ type: 'text' as const, text: JSON.stringify(result.data) }],
            structuredContent: toStructured(result.data),
            isError: result.isError ?? false,
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ error: message }) }],
            isError: true,
          }
        }
      }
    )
  }

  return server
}

/** MCP `structuredContent` must be a JSON object; wrap primitives/arrays. */
function toStructured(data: unknown): Record<string, unknown> {
  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    return data as Record<string, unknown>
  }
  return { result: data }
}
