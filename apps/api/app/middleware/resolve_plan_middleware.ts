import { HttpContext } from '@adonisjs/core/http'
import { PlanResolver } from '../core/plan_engine/plan.resolver.js'

export default class ResolvePlanMiddleware {
  public async handle(ctx: HttpContext, next: () => Promise<void>) {
    const organization = ctx.container.make('organization')
    
    if (organization) {
      const effectiveContext = PlanResolver.resolve(organization)
      
      // Inject into context
      ctx.container.singleton('policy', () => effectiveContext.policy)
      ctx.container.singleton('plan', () => effectiveContext.plan)
    }

    await next()
  }
}
