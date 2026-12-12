import type { HttpContext } from '@adonisjs/core/http'
import { z } from 'zod'
import { createRecipe } from './core/create_recipe.js'
import { recipeQuotaUsage } from './core/recipe_quota.js'
import { PostgresRecipeRepository } from './infrastructure/postgres_recipe_repository.js'
import type { RecipeRepositoryPort } from './core/recipe.repository.port.js'

/**
 * RecipeController (demo-recipe-manager module).
 *
 * Endpoints:
 *   GET  /v1/recipes  → list current tenant's recipes, with the quota usage
 *                       (`used` counts this month only; `recipes` is everything)
 *   POST /v1/recipes  → create one (consumes `recipes:created` quota)
 *
 * The route group is protected by both `middleware.auth()` and
 * `ResolveOrganizationMiddleware` so we have an authenticated user AND a
 * tenant pool bound on `ctx.container`.
 *
 * Quota consumption is wired here (not in a middleware) for MVP — the use
 * case stays pure (`createRecipe` doesn't know about quotas). The `limit`
 * value comes from a per-plan configuration hardcoded for now; the plan
 * engine will wire it dynamically in a future iteration.
 *
 * Removed by `pnpm strip:demo`.
 */

const createSchema = z.object({
  title: z.string().min(1, 'title required').max(200),
  prepTimeMinutes: z.number().int().positive().optional(),
  photoUrl: z.string().url().optional(),
  ingredients: z.array(z.string().min(1)).min(1, 'at least one ingredient'),
  steps: z.array(z.string().min(1)).min(1, 'at least one step'),
})

const DEFAULT_MONTHLY_QUOTA = 10

export default class RecipeController {
  constructor(
    private repoFactory: (
      pool: unknown
    ) => RecipeRepositoryPort = (pool) =>
      new PostgresRecipeRepository(pool as never)
  ) {}

  public async list({ container, response }: HttpContext) {
    const pool = container.make('tenant_db')
    const repo = this.repoFactory(pool)
    const quota = await recipeQuotaUsage(repo, new Date(), DEFAULT_MONTHLY_QUOTA)
    return response.ok({ recipes: await repo.list(), quota })
  }

  public async create({ container, request, response, auth }: HttpContext) {
    const parsed = createSchema.safeParse(request.body())
    if (!parsed.success) {
      return response.badRequest({ error: 'invalid_input', errors: parsed.error.flatten() })
    }

    const pool = container.make('tenant_db')
    const repo = this.repoFactory(pool)

    // Quota enforcement: count recipes created this month against the cap.
    // Pre-flight check; the use case then performs the insert. We do NOT
    // use the Redis Lua strict path here (kept for high-frequency metrics
    // like API calls) — recipe creation is low-frequency and "count rows"
    // is good enough.
    const { used } = await recipeQuotaUsage(repo, new Date(), DEFAULT_MONTHLY_QUOTA)
    if (used >= DEFAULT_MONTHLY_QUOTA) {
      return response.tooManyRequests({
        error: 'quota_exceeded',
        metric: 'recipes:created',
        used,
        limit: DEFAULT_MONTHLY_QUOTA,
      })
    }

    const user = auth.user!
    const outcome = await createRecipe(
      {
        title: parsed.data.title,
        prepTimeMinutes: parsed.data.prepTimeMinutes,
        photoUrl: parsed.data.photoUrl,
        ingredients: parsed.data.ingredients,
        steps: parsed.data.steps,
        createdBy: (user as { id: string }).id,
      },
      { repo }
    )

    if (!outcome.ok) {
      return response.badRequest({ error: outcome.error })
    }

    return response.created({ recipe: outcome.recipe })
  }
}
