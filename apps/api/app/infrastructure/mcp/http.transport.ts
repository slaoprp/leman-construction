import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * Serve one MCP request over Streamable HTTP in **stateless** mode: a fresh
 * transport + server per request (no session id). This fits a multi-tenant SaaS
 * where each request carries its own tenant context, and avoids holding
 * server-side session state across the edge.
 *
 * The caller builds the `server` already bound to the request's tenant context.
 */
export async function handleStreamableHttp(
  server: McpServer,
  req: IncomingMessage,
  res: ServerResponse,
  parsedBody?: unknown
): Promise<void> {
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })

  res.on('close', () => {
    void transport.close()
    void server.close()
  })

  await server.connect(transport)
  await transport.handleRequest(req, res, parsedBody)
}
