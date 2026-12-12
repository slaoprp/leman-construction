import { describe, it, expect } from 'vitest'
import { createRecipe } from '../../../modules/demo-recipe-manager/core/create_recipe.js'
import { InMemoryRecipeRepository } from '../../../modules/demo-recipe-manager/infrastructure/in_memory_recipe_repository.js'

/**
 * createRecipe use case — domain rules (no DB, no HTTP).
 *
 * Removed by `pnpm strip:demo` along with the rest of the module.
 */
describe('createRecipe', () => {
  it('creates a valid recipe and returns it', async () => {
    const repo = new InMemoryRecipeRepository()
    const outcome = await createRecipe(
      {
        title: 'Tarte aux pommes',
        ingredients: ['pommes', 'pâte'],
        steps: ['préchauffer', 'enfourner'],
        createdBy: 'user-1',
      },
      { repo }
    )
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.recipe.title).toBe('Tarte aux pommes')
      expect(outcome.recipe.createdBy).toBe('user-1')
    }
  })

  it('rejects empty title', async () => {
    const outcome = await createRecipe(
      { title: '', ingredients: ['x'], steps: ['y'], createdBy: 'u' },
      { repo: new InMemoryRecipeRepository() }
    )
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.error.code).toBe('invalid_input')
      if (outcome.error.code === 'invalid_input') {
        expect(outcome.error.details).toContain('title required')
      }
    }
  })

  it('rejects when ingredients list is empty', async () => {
    const outcome = await createRecipe(
      { title: 'X', ingredients: [], steps: ['y'], createdBy: 'u' },
      { repo: new InMemoryRecipeRepository() }
    )
    expect(outcome.ok).toBe(false)
  })

  it('rejects when steps list is empty', async () => {
    const outcome = await createRecipe(
      { title: 'X', ingredients: ['y'], steps: [], createdBy: 'u' },
      { repo: new InMemoryRecipeRepository() }
    )
    expect(outcome.ok).toBe(false)
  })

  it('rejects negative prep time', async () => {
    const outcome = await createRecipe(
      {
        title: 'X',
        prepTimeMinutes: -5,
        ingredients: ['y'],
        steps: ['z'],
        createdBy: 'u',
      },
      { repo: new InMemoryRecipeRepository() }
    )
    expect(outcome.ok).toBe(false)
  })

  it('persists the recipe so it appears in list()', async () => {
    const repo = new InMemoryRecipeRepository()
    await createRecipe(
      {
        title: 'R1',
        ingredients: ['a'],
        steps: ['b'],
        createdBy: 'u',
      },
      { repo }
    )
    const all = await repo.list()
    expect(all).toHaveLength(1)
    expect(all[0].title).toBe('R1')
  })
})

describe('InMemoryRecipeRepository.countCreatedSince', () => {
  it('counts only recipes created since the cutoff', async () => {
    const dates = [new Date(2025, 5, 1), new Date(2026, 5, 1), new Date(2026, 5, 19)]
    let idx = 0
    const repo = new InMemoryRecipeRepository({ clock: () => dates[idx] })
    for (idx = 0; idx < dates.length; idx++) {
      await repo.create({
        title: `r${idx}`,
        ingredients: ['x'],
        steps: ['y'],
        createdBy: 'u',
      })
    }
    expect(await repo.countCreatedSince(new Date(2026, 0, 1))).toBe(2)
    expect(await repo.countCreatedSince(new Date(2026, 5, 15))).toBe(1)
  })
})
