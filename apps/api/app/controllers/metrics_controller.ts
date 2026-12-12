import { metricsAdapter } from '../../start/observability.js'

export default class MetricsController {
  public async index({ response }: any) {
    const metrics = await metricsAdapter.getMetrics()

    response.header('Content-Type', 'text/plain')
    response.send(metrics)
  }
}
