import { tenantDashboardServiceFor } from '../../start/dashboard.js'

export default class DashboardController {
  public async show({ params, auth, request, response, container }: any) {
    const tenantId = params.tenantId
    // Assume auth context provides planId, fallback to free if missing (e.g. during dev/test without full auth)
    const planId = auth?.user?.planId || 'free'
    
    // Optional: Allow client to request specific metrics via query param ?metrics=a,b
    const requestedMetrics = request.input('metrics') 
      ? request.input('metrics').split(',') 
      : ['api_request', 'pdf_generated', 'job_execution']

    const stats = await tenantDashboardServiceFor(container.make('tenant_db')).getStats({
      tenantId,
      planId,
      metrics: requestedMetrics
    })

    return response.json(stats)
  }
}
