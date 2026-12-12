import type { HttpContext } from '@adonisjs/core/http'
import { createKernelMcpServer } from '#start/mcp.js'
import { handleStreamableHttp } from '#infrastructure/mcp/http.transport.js'

/**
 * HTTP entry point for the kernel MCP server (Streamable HTTP transport).
 *
 * Tenant resolution: the `x-tenant-id` header (dev/integration path). Once auth
 * is wired (README "État du kernel"), attach the org-resolving middleware to the
 * `/mcp` route and source the tenant from the resolved organization here instead.
 * The MCP handlers stay tenant-agnostic — the context is injected at this
 * transport boundary.
 */
export default class McpController {
  public async handle(ctx: HttpContext) {
    const tenantId = ctx.request.header('x-tenant-id') ?? undefined
    const server = createKernelMcpServer({ tenantId })

    // Write straight to the raw Node response. Adonis `response.finish()` is a
    // no-op once headers are sent, so there is no double-send.
    await handleStreamableHttp(
      server,
      ctx.request.request,
      ctx.response.response,
      ctx.request.body()
    )
  }
}
