import type { ZodRawShape } from 'zod'

/**
 * Per-call context injected by the transport layer (NOT by the tool handler).
 *
 * - HTTP streamable transport: resolved from the same tenant middleware as REST.
 * - stdio transport: read from MCP_TENANT_ID (dev/local, single tenant).
 *
 * Keeping the context out of the tool input keeps handlers transport-agnostic.
 */
export interface McpToolContext {
  tenantId?: string
}

/**
 * Transport-agnostic result of a kernel tool. The infrastructure adapter maps
 * `data` to MCP `content`/`structuredContent` and `isError` to MCP's tool error
 * flag. Core never imports the MCP SDK.
 */
export interface McpToolResult {
  data: unknown
  isError?: boolean
}

/**
 * A single kernel capability exposed as an MCP tool.
 *
 * `inputShape` is a Zod raw shape (e.g. `{ metric: z.string() }`) so it is
 * directly compatible with the SDK's `registerTool({ inputSchema })` AND can be
 * wrapped in `z.object(shape)` for standalone validation in unit tests.
 */
export interface McpTool {
  name: string
  description: string
  inputShape: ZodRawShape
  handler: (
    input: Record<string, unknown>,
    ctx: McpToolContext
  ) => Promise<McpToolResult>
}
