import { describe, it, expect } from 'vitest'
import { recipeQuotaUsage } from '../../../modules/demo-recipe-manager/core/recipe_quota.js'
import { InMemoryRecipeRepository } from '../../../modules/demo-recipe-manager/infrastructure/in_memory_recipe_repository.js'

/**
 * recipeQuotaUsage — what the quota counted, and over which window.
 *
 * The screen used to print `recipes.length` as "N/10 this month": every
 * recipe ever created, labelled with the window the quota counts. From the
 * second month on, it read "10/10" while the quota had reset to zero.
 *
 * Removed by `pnpm strip:demo` along with the rest of the module.
 */
describe('recipeQuotaUsage', () => {
  const input = { title: 't', ingredients: ['i'], steps: ['s'], createdBy: 'u' }

  async function repoWith(dates: Date[]) {
    let at = dates[0]
    const repo = new InMemoryRecipeRepository({ clock: () => at })
    for (const date of dates) {
      at = date
      await repo.create(input)
    }
    return repo
  }

  it('counts only the recipes created since the start of the current month', async () => {
    const repo = await repoWith([
      new Date(2026, 8, 3),
      new Date(2026, 8, 28),
      new Date(2026, 9, 2),
    ])

    const usage = await recipeQuotaUsage(repo, new Date(2026, 9, 17), 10)

    expect(usage.used).toBe(1)
    expect((await repo.list()).length).toBe(3)
  })

  it('returns the window it counted, so the screen describes what was loaded', async () => {
    const repo = await repoWith([])

    const usage = await recipeQuotaUsage(repo, new Date(2026, 9, 17, 15, 30), 10)

    expect(usage.periodStart).toEqual(new Date(2026, 9, 1, 0, 0, 0, 0))
    expect(usage.limit).toBe(10)
    expect(usage.used).toBe(0)
  })
})
