import type { HttpContext } from '@adonisjs/core/http'
import { checkHealth } from '../infrastructure/health.js'

export default class HealthController {
  async index({ response }: HttpContext) {
    const health = await checkHealth()

    if (!health.ok) {
      return response.status(503).send({ error: 'unhealthy', ...health })
    }

    return health
  }
}
