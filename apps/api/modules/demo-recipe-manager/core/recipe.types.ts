/**
 * Recipe — entity stored in the tenant DB (table `recipes`).
 *
 * Removed by `pnpm strip:demo` along with the rest of the module.
 */
export interface Recipe {
  id: string
  title: string
  prepTimeMinutes: number | null
  photoUrl: string | null
  ingredients: string[]
  steps: string[]
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateRecipeInput {
  title: string
  prepTimeMinutes?: number
  photoUrl?: string
  ingredients: string[]
  steps: string[]
  createdBy: string
}
