import type { RecipeRepositoryPort } from './recipe.repository.port.js'
import type { CreateRecipeInput, Recipe } from './recipe.types.js'

export type CreateRecipeError =
  | { code: 'invalid_input'; details: string[] }
  | { code: 'quota_exceeded' }

export type CreateRecipeOutcome =
  | { ok: true; recipe: Recipe }
  | { ok: false; error: CreateRecipeError }

/**
 * Create a recipe on the current tenant.
 *
 * Domain rules (no HTTP, no DB):
 *   - title is required and ≤ 200 chars
 *   - ingredients ≥ 1, steps ≥ 1
 *   - prepTimeMinutes, if provided, is a positive integer
 *
 * Quota enforcement is wired in the HTTP layer (middleware on POST), not
 * here — the use case stays pure. The error type still includes
 * `quota_exceeded` for symmetry, returned by the controller after
 * `EnforcementService.reserve(...)` denies.
 */
export async function createRecipe(
  input: CreateRecipeInput,
  deps: { repo: RecipeRepositoryPort }
): Promise<CreateRecipeOutcome> {
  const errors = validate(input)
  if (errors.length > 0) {
    return { ok: false, error: { code: 'invalid_input', details: errors } }
  }
  const recipe = await deps.repo.create(input)
  return { ok: true, recipe }
}

function validate(input: CreateRecipeInput): string[] {
  const errors: string[] = []
  if (!input.title || input.title.trim() === '') errors.push('title required')
  if (input.title && input.title.length > 200) errors.push('title too long')
  if (!Array.isArray(input.ingredients) || input.ingredients.length === 0) {
    errors.push('at least one ingredient required')
  }
  if (!Array.isArray(input.steps) || input.steps.length === 0) {
    errors.push('at least one step required')
  }
  if (
    input.prepTimeMinutes !== undefined &&
    (!Number.isInteger(input.prepTimeMinutes) || input.prepTimeMinutes <= 0)
  ) {
    errors.push('prepTimeMinutes must be a positive integer')
  }
  return errors
}
