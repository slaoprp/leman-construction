import { describe, expect, it } from 'vitest'
import { API_STATUS, type ApiStatus } from '../src/api-status'

/**
 * Les quatre états d'une lecture — `audit:states` renvoie ici.
 *
 * Quatre valeurs DISTINCTES : si deux se confondaient, « réussi mais vide »
 * se relirait comme « pas encore demandé », et c'est exactement la faute que
 * la norme existe pour empêcher.
 */
describe('API_STATUS', () => {
  it('names exactly four distinct states', () => {
    const states: ApiStatus[] = Object.values(API_STATUS)
    expect(states).toEqual(['idle', 'pending', 'success', 'error'])
    expect(new Set(states).size).toBe(4)
  })
})
