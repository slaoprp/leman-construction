import type { CreateRecipeInput, Recipe } from './recipe.types.js'

/**
 * Recipe repository port — implemented by an in-memory adapter (tests) and a
 * Postgres adapter (runtime, talks to the TENANT DB).
 */
export interface RecipeRepositoryPort {
  create(input: CreateRecipeInput): Promise<Recipe>
  list(): Promise<Recipe[]>
  countCreatedSince(since: Date): Promise<number>
}
