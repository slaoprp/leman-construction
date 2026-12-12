import { z } from 'zod'
import type { McpTool, McpToolContext, McpToolResult } from './mcp.tool.types.js'
import type { PlanDefinition } from '../plan_engine/plan.types.js'
import type { QuotaMode } from '../metering/remaining.quota.service.js'

/**
 * Dependencies the kernel tools delegate to. Declared as narrow structural
 * interfaces (not concrete classes) so the registry stays decoupled and trivial
 * to unit-test with fakes. The composition root (`start/mcp.ts`) supplies the
 * real core services.
 */
export interface KernelToolDeps {
  planRegistry: {
    get(name: string): PlanDefinition
    list(): PlanDefinition[]
  }
  remainingQuota: {
    // Return `mode` widened to string to match RemainingQuotaService's inferred
    // return; the result is forwarded verbatim as tool output.
    getRemaining(params: {
      tenantId: string
      metric: string
      limit: number | null
      mode: QuotaMode
    }): Promise<{ limit: number | null; remaining: number; mode: string }>
  }
  featureFlags: {
    isEnabled(
      feature: string,
      context: { tenantId: string; planId?: string }
    ): Promise<boolean>
  }
  usageReader: {
    /* Le tenant est requis : l'usage vit dans la base de CHAQUE organisation.
       Sans lui, l'outil lisait la base maître, qui n'a pas ces tables. */
    getCurrentMonthlyUsage(metric: string, tenantId: string): Promise<number>
  }
}

/** Thrown when a tool requires a tenant but none was provided by the transport. */
export class MissingTenantError extends Error {
  constructor(tool: string) {
    super(`Tool "${tool}" requires a tenant context (none provided).`)
    this.name = 'MissingTenantError'
  }
}

function requireTenant(tool: string, ctx: McpToolContext): string {
  if (!ctx.tenantId) throw new MissingTenantError(tool)
  return ctx.tenantId
}

/** Derive the included quota for a metric from the plan, or null (unlimited). */
function limitForMetric(plan: PlanDefinition, metric: string): number | null {
  const entry = plan.metering?.[metric as keyof NonNullable<PlanDefinition['metering']>]
  if (entry && typeof entry === 'object' && 'included' in entry) {
    return (entry as { included: number }).included
  }
  return null
}

/**
 * Build the kernel's MCP tool registry — the single source of truth for which
 * tools exist and what they do. Both transports (stdio + HTTP streamable)
 * consume this exact list, so they can never diverge.
 *
 * Only capabilities the core actually supports today are wired (plans, quotas,
 * feature-flags, metering). auth/tenant/org are declared but return an explicit
 * not-implemented error so the contract is visible without lying about it.
 */
export function createKernelTools(deps: KernelToolDeps): McpTool[] {
  const notImplemented = (name: string, reason: string): McpToolResult => ({
    isError: true,
    data: { error: 'not_implemented', tool: name, reason },
  })

  return [
    {
      name: 'kernel.plan.list',
      description:
        'List all plans defined by the kernel (free/pro/enterprise, etc.) with their policies.',
      inputShape: {},
      async handler() {
        return { data: { plans: deps.planRegistry.list() } }
      },
    },
    {
      name: 'kernel.plan.get',
      description:
        'Get a single plan definition by name. Unknown names fall back to the free plan.',
      inputShape: { name: z.string().min(1).describe('Plan name, e.g. "pro".') },
      async handler(input) {
        const name = input.name as string
        return { data: { plan: deps.planRegistry.get(name) } }
      },
    },
    {
      name: 'kernel.quota.remaining',
      description:
        'Remaining quota for a tenant + metric. The limit is derived from the tenant plan; pass a plan name to override the plan used for derivation.',
      inputShape: {
        metric: z.string().min(1).describe('Metric key, e.g. "api_request".'),
        plan: z
          .string()
          .min(1)
          .optional()
          .describe('Plan name to derive the limit from. Defaults to "free".'),
        mode: z
          .enum(['soft', 'hard'])
          .optional()
          .describe('Enforcement mode. Defaults to "hard".'),
      },
      async handler(input, ctx) {
        const tenantId = requireTenant('kernel.quota.remaining', ctx)
        const metric = input.metric as string
        const plan = deps.planRegistry.get((input.plan as string) ?? 'free')
        const limit = limitForMetric(plan, metric)
        const mode = ((input.mode as QuotaMode) ?? 'hard') satisfies QuotaMode
        const result = await deps.remainingQuota.getRemaining({
          tenantId,
          metric,
          limit,
          mode,
        })
        return { data: result }
      },
    },
    {
      name: 'kernel.feature.isEnabled',
      description:
        'Evaluate whether a feature flag is enabled for the current tenant (and optional plan).',
      inputShape: {
        feature: z.string().min(1).describe('Feature key from the registry.'),
        plan: z.string().min(1).optional().describe('Plan id for plan-based rollout.'),
      },
      async handler(input, ctx) {
        const tenantId = requireTenant('kernel.feature.isEnabled', ctx)
        const feature = input.feature as string
        const enabled = await deps.featureFlags.isEnabled(feature, {
          tenantId,
          planId: input.plan as string | undefined,
        })
        return { data: { feature, enabled } }
      },
    },
    {
      name: 'kernel.metering.usage',
      description: 'Current monthly usage for a metric.',
      inputShape: {
        metric: z.string().min(1).describe('Metric key, e.g. "api_request".'),
      },
      async handler(input, ctx) {
        const tenantId = requireTenant('kernel.metering.usage', ctx)
        const metric = input.metric as string
        const usage = await deps.usageReader.getCurrentMonthlyUsage(metric, tenantId)
        return { data: { metric, usage } }
      },
    },
    // --- Declared but not yet wired (kernel HTTP câblage partiel) ---
    {
      name: 'kernel.auth.whoami',
      description:
        '[not implemented] Identity of the current principal. Pending auth wiring.',
      inputShape: {},
      async handler() {
        return notImplemented(
          'kernel.auth.whoami',
          'Auth is not wired yet (no User model / sessions). See README "État du kernel".'
        )
      },
    },
    {
      name: 'kernel.tenant.current',
      description:
        '[not implemented] Details of the resolved tenant. Pending tenant provisioning.',
      inputShape: {},
      async handler() {
        return notImplemented(
          'kernel.tenant.current',
          'Tenant provisioning is partial (no Neon provisioner). See README "État du kernel".'
        )
      },
    },
    {
      name: 'kernel.org.list',
      description:
        '[not implemented] List organizations / memberships. Pending org controllers.',
      inputShape: {},
      async handler() {
        return notImplemented(
          'kernel.org.list',
          'Organizations have no controller/invite/role yet. See README "État du kernel".'
        )
      },
    },
  ]
}
