import { describe, it, expect } from 'vitest'
import { RequestContainer } from '../../app/infrastructure/request_container.js'
import ContainerMiddleware from '../../app/middleware/container_middleware.js'

/**
 * Le conteneur de requête — ce que `ctx.container` promettait sans exister.
 *
 * Les résolveurs de locataire écrivent `ctx.container.singleton('tenant_db', …)`
 * et les contrôleurs lisent `ctx.container.make('tenant_db')`. Sous Adonis 6,
 * `HttpContext` n'a pas de `container` : seuls les tests, qui fabriquent leur
 * propre `ctx`, le voyaient. En production, chaque route d'organisation serait
 * morte sur « Cannot read properties of undefined ».
 */
describe('RequestContainer', () => {
  it('returns what a singleton factory produced, built once', () => {
    const container = new RequestContainer()
    let built = 0
    container.singleton('tenant_db', () => ({ pool: ++built }))

    expect(container.make('tenant_db')).toEqual({ pool: 1 })
    expect(container.make('tenant_db')).toBe(container.make('tenant_db'))
    expect(built).toBe(1)
  })

  it('refuses a key nobody bound, naming it', () => {
    expect(() => new RequestContainer().make('organization')).toThrow('organization')
  })
})

describe('ContainerMiddleware', () => {
  it('gives every request its own container before the next middleware runs', async () => {
    const ctx = {} as any
    let seen: unknown
    await new ContainerMiddleware().handle(ctx, async () => {
      seen = ctx.container
    })
    expect(seen).toBeInstanceOf(RequestContainer)
  })
})
