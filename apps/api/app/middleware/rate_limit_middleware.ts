import { HttpContext } from '@adonisjs/core/http'
import { RateLimitService } from '../infrastructure/rate_limit_service.js'
import { EnforcementService } from '../core/metering/enforcement.service.js'
import { usageReaderFor, usageRecorderFor } from '../infrastructure/usage_composition.js'

export default class RateLimitMiddleware {
  public async handle(ctx: HttpContext, next: () => Promise<void>) {
    // Requires ResolveOrganizationMiddleware to have run
    const org = ctx.container.make('organization') as any
    
    if (org) {
      const db = ctx.container.make('tenant_db') as any
      const policy = ctx.container.make('policy') as any
      
      // Infra Layer: Rate Limiting
      const allowed = await RateLimitService.checkTenantLimit(org.id, 'requests', policy)
      if (!allowed) {
        return ctx.response.tooManyRequests({ error: 'Tenant rate limit exceeded' })
      }

      await next()

      // Economic Layer: Enforcement & Usage Recording (Post-Execution)
      if (ctx.response.getStatus() < 400) {
        const usageReader = usageReaderFor(db)
        const enforcement = new EnforcementService(usageReader)
        const config = {
          mode: 'soft' as const,
          limit: (policy as any).metering?.api_request?.included ?? null
        }
        const { overage } = await enforcement.canConsume(org.id, 'api_request', config)
        
        usageRecorderFor(db).record({ 
          organizationId: org.id,
          metric: 'api_request', 
          value: 1, 
          is_overage: overage > 0,
          sourceId: ctx.request.id()
        })
      }
    } else {
      await next()
    }
  }
}
