import { getPlan, listPlans } from '#core/plan_engine/plan.registry.js'
import { createKernelTools } from '#core/mcp/kernel.tools.js'
import { buildMcpServer } from '#infrastructure/mcp/mcp.server.factory.js'
import type { McpToolContext } from '#core/mcp/mcp.tool.types.js'
import { currentMonthlyUsageForTenant, remainingQuotaServiceForTenant } from './quota.js'
import { featureFlagEngine } from './feature_flags.js'

/**
 * Composition root for the kernel MCP server.
 *
 * Wires the pure tool registry (`createKernelTools`) to the SAME core service
 * instances already used by the REST layer (`start/quota.ts`,
 * `start/feature_flags.ts`) — so MCP and REST never diverge in behaviour.
 *
 * Both transports (stdio + HTTP streamable) build their server from
 * `createKernelMcpServer(ctx)`.
 */
export const kernelTools = createKernelTools({
  planRegistry: { get: getPlan, list: listPlans },
  remainingQuota: {
    getRemaining: async (params) =>
      (await remainingQuotaServiceForTenant(params.tenantId)).getRemaining(params),
  },
  featureFlags: featureFlagEngine,
  usageReader: { getCurrentMonthlyUsage: currentMonthlyUsageForTenant },
})

/** Build a kernel MCP server bound to the given tenant context. */
export function createKernelMcpServer(ctx: McpToolContext = {}) {
  return buildMcpServer(kernelTools, ctx)
}
