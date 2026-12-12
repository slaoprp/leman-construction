import type { Pool } from 'pg'
import type { RecipeRepositoryPort } from '../core/recipe.repository.port.js'
import type { CreateRecipeInput, Recipe } from '../core/recipe.types.js'

/**
 * Postgres recipe repository — tenant DB only.
 *
 * Receives a `Pool` (from `TenantDbManager`) in its constructor, never
 * touches a global `db` service. JSON columns are passed as `CAST($n AS jsonb)`
 * for portability (mirrors `PostgresSiteContentRepository`).
 */
export class PostgresRecipeRepository implements RecipeRepositoryPort {
  constructor(private pool: Pool) {}

  async create(input: CreateRecipeInput): Promise<Recipe> {
    const { rows } = await this.pool.query(
      `INSERT INTO recipes (
         title, prep_time_minutes, photo_url, ingredients, steps, created_by
       ) VALUES ($1, $2, $3, CAST($4 AS jsonb), CAST($5 AS jsonb), $6)
       RETURNING id, title, prep_time_minutes, photo_url, ingredients, steps,
                 created_by, created_at, updated_at`,
      [
        input.title,
        input.prepTimeMinutes ?? null,
        input.photoUrl ?? null,
        JSON.stringify(input.ingredients),
        JSON.stringify(input.steps),
        input.createdBy,
      ]
    )
    return rowToRecipe(rows[0])
  }

  async list(): Promise<Recipe[]> {
    const { rows } = await this.pool.query(
      `SELECT id, title, prep_time_minutes, photo_url, ingredients, steps,
              created_by, created_at, updated_at
       FROM recipes ORDER BY created_at DESC`
    )
    return rows.map(rowToRecipe)
  }

  async countCreatedSince(since: Date): Promise<number> {
    const { rows } = await this.pool.query(
      `SELECT COUNT(*)::int AS count FROM recipes WHERE created_at >= $1`,
      [since]
    )
    return Number(rows[0]?.count ?? 0)
  }
}

function rowToRecipe(row: Record<string, unknown>): Recipe {
  return {
    id: row.id as string,
    title: row.title as string,
    prepTimeMinutes:
      row.prep_time_minutes != null ? Number(row.prep_time_minutes) : null,
    photoUrl: (row.photo_url as string | null) ?? null,
    ingredients: Array.isArray(row.ingredients)
      ? (row.ingredients as string[])
      : [],
    steps: Array.isArray(row.steps) ? (row.steps as string[]) : [],
    createdBy: row.created_by as string,
    createdAt: new Date(row.created_at as string | number | Date),
    updatedAt: new Date(row.updated_at as string | number | Date),
  }
}
