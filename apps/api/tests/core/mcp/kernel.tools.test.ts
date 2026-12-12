import { describe, it, expect, vi } from 'vitest'
import { z } from 'zod'
import {
  createKernelTools,
  MissingTenantError,
  type KernelToolDeps,
} from '#core/mcp/kernel.tools.js'
import type { McpTool, McpToolContext } from '#core/mcp/mcp.tool.types.js'
import type { PlanDefinition } from '#core/plan_engine/plan.types.js'

const freePlan: PlanDefinition = {
  name: 'free',
  metering: { api_request: { included: 1000 } },
}
const proPlan: PlanDefinition = {
  name: 'pro',
  metering: { api_request: { included: 50000 } },
}

function makeDeps(overrides: Partial<KernelToolDeps> = {}): KernelToolDeps {
  return {
    planRegistry: {
      get: vi.fn((name: string) => (name === 'pro' ? proPlan : freePlan)),
      list: vi.fn(() => [freePlan, proPlan]),
    },
    remainingQuota: {
      getRemaining: vi.fn(async () => ({ limit: 1000, remaining: 950, mode: 'hard' as const })),
    },
    featureFlags: {
      isEnabled: vi.fn(async () => true),
    },
    usageReader: {
      getCurrentMonthlyUsage: vi.fn(async () => 42),
    },
    ...overrides,
  }
}

function byName(tools: McpTool[], name: string): McpTool {
  const tool = tools.find((t) => t.name === name)
  if (!tool) throw new Error(`tool ${name} not found`)
  return tool
}

/** Validate input exactly as the SDK would (z.object(shape)) then run handler. */
async function call(tool: McpTool, input: unknown, ctx: McpToolContext = {}) {
  const parsed = z.object(tool.inputShape).parse(input)
  return tool.handler(parsed, ctx)
}

describe('createKernelTools', () => {
  it('exposes a unique, non-empty set of namespaced tools with descriptions', () => {
    const tools = createKernelTools(makeDeps())
    expect(tools.length).toBeGreaterThan(0)
    const names = tools.map((t) => t.name)
    expect(new Set(names).size).toBe(names.length) // unique
    for (const tool of tools) {
      expect(tool.name).toMatch(/^kernel\./)
      expect(tool.description.length).toBeGreaterThan(0)
      expect(tool.inputShape).toBeTypeOf('object')
    }
  })

  describe('kernel.plan.list', () => {
    it('returns all plans from the registry', async () => {
      const deps = makeDeps()
      const res = await call(byName(createKernelTools(deps), 'kernel.plan.list'), {})
      expect(res.isError).toBeFalsy()
      expect(res.data).toEqual({ plans: [freePlan, proPlan] })
      expect(deps.planRegistry.list).toHaveBeenCalledOnce()
    })
  })

  describe('kernel.plan.get', () => {
    it('delegates to registry.get with the requested name', async () => {
      const deps = makeDeps()
      const res = await call(byName(createKernelTools(deps), 'kernel.plan.get'), { name: 'pro' })
      expect(res.data).toEqual({ plan: proPlan })
      expect(deps.planRegistry.get).toHaveBeenCalledWith('pro')
    })

    it('rejects a missing name via the input schema', async () => {
      const tool = byName(createKernelTools(makeDeps()), 'kernel.plan.get')
      expect(() => z.object(tool.inputShape).parse({})).toThrow()
    })
  })

  describe('kernel.quota.remaining', () => {
    it('derives the limit from the plan metering and delegates', async () => {
      const deps = makeDeps()
      const res = await call(
        byName(createKernelTools(deps), 'kernel.quota.remaining'),
        { metric: 'api_request', plan: 'pro' },
        { tenantId: 't1' }
      )
      expect(deps.remainingQuota.getRemaining).toHaveBeenCalledWith({
        tenantId: 't1',
        metric: 'api_request',
        limit: 50000,
        mode: 'hard',
      })
      expect(res.data).toEqual({ limit: 1000, remaining: 950, mode: 'hard' })
    })

    it('passes a null limit for an unmetered metric (unlimited)', async () => {
      const deps = makeDeps()
      await call(
        byName(createKernelTools(deps), 'kernel.quota.remaining'),
        { metric: 'unknown_metric', mode: 'soft' },
        { tenantId: 't1' }
      )
      expect(deps.remainingQuota.getRemaining).toHaveBeenCalledWith({
        tenantId: 't1',
        metric: 'unknown_metric',
        limit: null,
        mode: 'soft',
      })
    })

    it('throws MissingTenantError when no tenant context is provided', async () => {
      const tool = byName(createKernelTools(makeDeps()), 'kernel.quota.remaining')
      await expect(call(tool, { metric: 'api_request' }, {})).rejects.toBeInstanceOf(
        MissingTenantError
      )
    })
  })

  describe('kernel.feature.isEnabled', () => {
    it('builds the feature context from tenant + plan and delegates', async () => {
      const deps = makeDeps()
      const res = await call(
        byName(createKernelTools(deps), 'kernel.feature.isEnabled'),
        { feature: 'beta_ui', plan: 'pro' },
        { tenantId: 't9' }
      )
      expect(deps.featureFlags.isEnabled).toHaveBeenCalledWith('beta_ui', {
        tenantId: 't9',
        planId: 'pro',
      })
      expect(res.data).toEqual({ feature: 'beta_ui', enabled: true })
    })

    it('requires a tenant', async () => {
      const tool = byName(createKernelTools(makeDeps()), 'kernel.feature.isEnabled')
      await expect(call(tool, { feature: 'x' }, {})).rejects.toBeInstanceOf(MissingTenantError)
    })
  })

  describe('kernel.metering.usage', () => {
    it("returns the current monthly usage read on the tenant's own database", async () => {
      const deps = makeDeps()
      const res = await call(
        byName(createKernelTools(deps), 'kernel.metering.usage'),
        { metric: 'api_request' },
        { tenantId: 'tenant-1' }
      )
      expect(deps.usageReader.getCurrentMonthlyUsage).toHaveBeenCalledWith('api_request', 'tenant-1')
      expect(res.data).toEqual({ metric: 'api_request', usage: 42 })
    })

    it('requires a tenant — usage lives in each organisation’s database', async () => {
      const tool = byName(createKernelTools(makeDeps()), 'kernel.metering.usage')
      await expect(call(tool, { metric: 'api_request' }, {})).rejects.toBeInstanceOf(MissingTenantError)
    })
  })

  describe('not-implemented kernel tools', () => {
    it.each(['kernel.auth.whoami', 'kernel.tenant.current', 'kernel.org.list'])(
      '%s returns an explicit not_implemented error',
      async (name) => {
        const res = await call(byName(createKernelTools(makeDeps()), name), {})
        expect(res.isError).toBe(true)
        expect(res.data).toMatchObject({ error: 'not_implemented', tool: name })
      }
    )
  })
})
