import { usageReaderFor, usageRecorderFor } from '../infrastructure/usage_composition.js'
import { EnforcementService } from '../core/metering/enforcement.service.js'
import { logger } from '../infrastructure/logger.js'

export class PDFService {
  /**
   * Generates a PDF and tracks usage with economic enforcement.
   */
  public static async generate(ctx: any, filename: string, content: any): Promise<void> {
    const db = ctx.container.make('tenant_db')
    const policy = ctx.container.make('policy')
    const organization = ctx.container.make('organization')

    // 1. Economic Enforcement Check
    const usageReader = usageReaderFor(db)
    const enforcer = new EnforcementService(usageReader)
    
    const config = {
      mode: 'soft' as const,
      limit: (policy as any).metering?.pdf_generated?.included ?? null
    }
    const { overage } = await enforcer.canConsume(organization.id, 'pdf_generated', config)

    if (overage) {
      logger.warn({ organizationId: organization.id }, '[Enforcement] PDF generation marked as overage')
    }

    // 2. Business Logic (Mock)
    logger.info({ organizationId: organization.id, filename }, 'Generating PDF...')
    
    // 3. Record Usage
    await usageRecorderFor(db).record({
      organizationId: organization.id,
      metric: 'pdf_generated',
      value: 1,
      is_overage: overage > 0
    })
  }
}
