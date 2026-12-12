import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * RecipeController — isolation tests.
 *
 * Mocks pg-dependent default factory so tests don't pull a real Pool.
 * Quota = "count rows this month" stored in InMemoryRecipeRepository.
 *
 * Removed by `pnpm strip:demo` along with the rest of the module.
 */

vi.mock(
  '../../modules/demo-recipe-manager/infrastructure/postgres_recipe_repository.js',
  () => ({ PostgresRecipeRepository: class {} })
)

const { default: RecipeController } = await import(
  '../../modules/demo-recipe-manager/controller.js'
)
const { InMemoryRecipeRepository } = await import(
  '../../modules/demo-recipe-manager/infrastructure/in_memory_recipe_repository.js'
)

function makeCtx(over: { body?: unknown; userId?: string } = {}) {
  const response = {
    ok: vi.fn((p: unknown) => ({ status: 200, body: p })),
    created: vi.fn((p: unknown) => ({ status: 201, body: p })),
    badRequest: vi.fn((p: unknown) => ({ status: 400, body: p })),
    tooManyRequests: vi.fn((p: unknown) => ({ status: 429, body: p })),
  }
  return {
    request: { body: () => over.body ?? {} },
    response,
    container: { make: (_key: string) => ({}) },
    auth: { user: { id: over.userId ?? 'user-1' } },
  } as any
}

describe('RecipeController.create', () => {
  let repo: InstanceType<typeof InMemoryRecipeRepository>
  let controller: InstanceType<typeof RecipeController>

  beforeEach(() => {
    repo = new InMemoryRecipeRepository()
    controller = new RecipeController(() => repo)
  })

  it('returns 400 on invalid payload', async () => {
    const ctx = makeCtx({ body: { title: '', ingredients: [], steps: [] } })
    await controller.create(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalled()
  })

  it('creates a recipe with the authenticated user as creator', async () => {
    const ctx = makeCtx({
      userId: 'user-42',
      body: {
        title: 'Tarte',
        ingredients: ['pommes'],
        steps: ['enfourner'],
      },
    })
    await controller.create(ctx)
    expect(ctx.response.created).toHaveBeenCalled()
    const payload = ctx.response.created.mock.calls[0][0]
    expect(payload.recipe.title).toBe('Tarte')
    expect(payload.recipe.createdBy).toBe('user-42')
  })

  it('returns 429 once the monthly quota is exhausted', async () => {
    // Default limit is 10; create 10 first.
    for (let i = 0; i < 10; i++) {
      const ctx = makeCtx({
        body: {
          title: `r${i}`,
          ingredients: ['x'],
          steps: ['y'],
        },
      })
      await controller.create(ctx)
    }

    const ctx = makeCtx({
      body: {
        title: 'over',
        ingredients: ['x'],
        steps: ['y'],
      },
    })
    await controller.create(ctx)
    expect(ctx.response.tooManyRequests).toHaveBeenCalled()
    const payload = ctx.response.tooManyRequests.mock.calls[0][0]
    expect(payload.error).toBe('quota_exceeded')
    expect(payload.metric).toBe('recipes:created')
    expect(payload.limit).toBe(10)
  })
})

describe('RecipeController.list', () => {
  it('returns the recipes from the repo', async () => {
    const repo = new InMemoryRecipeRepository()
    await repo.create({
      title: 'r1',
      ingredients: ['x'],
      steps: ['y'],
      createdBy: 'u',
    })
    const controller = new RecipeController(() => repo)
    const ctx = makeCtx()
    await controller.list(ctx)

    expect(ctx.response.ok).toHaveBeenCalled()
    const payload = ctx.response.ok.mock.calls[0][0]
    expect(payload.recipes).toHaveLength(1)
    expect(payload.recipes[0].title).toBe('r1')
  })

  it('reports the quota counted this month, not the number of recipes listed', async () => {
    // Day 1 of the previous month: `setMonth(-1)` on a 31st can land in the same month.
    const today = new Date()
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    let at = lastMonth
    const repo = new InMemoryRecipeRepository({ clock: () => at })
    const input = { title: 'r', ingredients: ['x'], steps: ['y'], createdBy: 'u' }
    await repo.create(input)
    await repo.create(input)
    at = new Date()
    await repo.create(input)

    const ctx = makeCtx()
    await new RecipeController(() => repo).list(ctx)

    const payload = ctx.response.ok.mock.calls[0][0]
    expect(payload.recipes).toHaveLength(3)
    expect(payload.quota.used).toBe(1)
    expect(payload.quota.limit).toBe(10)
    expect(payload.quota.periodStart.getDate()).toBe(1)
  })
})
