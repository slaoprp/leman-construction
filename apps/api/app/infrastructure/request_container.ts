/**
 * Ce qu'une requête résout pour elle seule : son locataire, sa base, son plan.
 *
 * Les résolveurs écrivent `ctx.container.singleton(clé, fabrique)`, les
 * contrôleurs lisent `ctx.container.make(clé)`. Le conteneur d'Adonis est
 * celui de l'APPLICATION — y lier `tenant_db` mélangerait les cabinets entre
 * deux requêtes. Celui-ci naît et meurt avec la requête
 * (`container_middleware`).
 */
export class RequestContainer {
  private readonly factories = new Map<string, () => unknown>()
  private readonly built = new Map<string, unknown>()

  singleton(key: string, factory: () => unknown): void {
    this.factories.set(key, factory)
    this.built.delete(key)
  }

  make<T = any>(key: string): T {
    if (!this.built.has(key)) {
      const factory = this.factories.get(key)
      if (!factory) {
        throw new Error(
          `Rien n'est lié à « ${key} » pour cette requête — le middleware qui le résout a-t-il tourné ?`
        )
      }
      this.built.set(key, factory())
    }
    return this.built.get(key) as T
  }
}
