import type { HttpContext } from '@adonisjs/core/http'
import { remainingQuotaServiceFor } from '#start/quota.js'

/*
 * Servie sans authentification jusqu'au 2026-10-18 : n'importe qui lisait les
 * quotas de n'importe quelle organisation en changeant l'identifiant du
 * chemin, et l'usage se lisait dans la base maître. La route passe derrière
 * `auth` + `resolveTenant` ; le chemin doit désigner l'organisation résolue.
 */
export default class QuotaController {
  async remaining({ params, response, container }: HttpContext) {
    const organization = container.make<{ id: string }>('organization')
    if (params.tenantId !== organization.id) {
      return response.forbidden({ error: 'tenant_mismatch' })
    }

    const limit = 100 // extract from plan engine properly
    const mode = 'hard'

    const result = await remainingQuotaServiceFor(container.make('tenant_db')).getRemaining({
      tenantId: organization.id,
      metric: params.metric,
      limit,
      mode,
    })

    return response.ok(result)
  }
}
