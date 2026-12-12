import type { RecipeRepositoryPort } from '../core/recipe.repository.port.js'
import type { CreateRecipeInput, Recipe } from '../core/recipe.types.js'

/**
 * In-memory recipe repository for tests and dev fixtures. Mirrors what the
 * Postgres adapter does (tenant DB writes) without touching pg.
 */
export class InMemoryRecipeRepository implements RecipeRepositoryPort {
  private recipes: Recipe[] = []
  private nextId = 1
  private now = () => new Date()

  constructor(opts?: { clock?: () => Date }) {
    if (opts?.clock) this.now = opts.clock
  }

  async create(input: CreateRecipeInput): Promise<Recipe> {
    const recipe: Recipe = {
      id: `recipe-${this.nextId++}`,
      title: input.title,
      prepTimeMinutes: input.prepTimeMinutes ?? null,
      photoUrl: input.photoUrl ?? null,
      ingredients: [...input.ingredients],
      steps: [...input.steps],
      createdBy: input.createdBy,
      createdAt: this.now(),
      updatedAt: this.now(),
    }
    this.recipes.push(recipe)
    return recipe
  }

  async list(): Promise<Recipe[]> {
    return [...this.recipes].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    )
  }

  async countCreatedSince(since: Date): Promise<number> {
    return this.recipes.filter((r) => r.createdAt >= since).length
  }
}
