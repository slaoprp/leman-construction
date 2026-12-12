import type { RecipeRepositoryPort } from './recipe.repository.port.js'

export type RecipeQuotaUsage = {
  used: number
  limit: number
  /** Start of the window `used` was counted over — what a screen must describe. */
  periodStart: Date
}

/**
 * How much of the monthly recipe quota the current tenant has consumed.
 *
 * The same count gates `POST /v1/recipes` and feeds the screen, so the two
 * cannot disagree. `now` is given, not read: the window is a decision of the
 * caller, and a test can place it anywhere.
 */
export async function recipeQuotaUsage(
  repo: RecipeRepositoryPort,
  now: Date,
  limit: number
): Promise<RecipeQuotaUsage> {
  const periodStart = startOfMonth(now)
  const used = await repo.countCreatedSince(periodStart)
  return { used, limit, periodStart }
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0)
}
