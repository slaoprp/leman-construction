import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

/**
 * Connect a built kernel MCP server to stdio (dev/local, single tenant).
 * Resolves once the transport is wired; the process then stays alive serving
 * MCP over stdin/stdout until the client disconnects.
 */
export async function connectStdio(server: McpServer): Promise<StdioServerTransport> {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  return transport
}
