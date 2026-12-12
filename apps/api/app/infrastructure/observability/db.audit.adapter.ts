import { AuditPort } from '#core/observability/audit.port.js'
import { AuditEvent } from '#core/observability/audit.types.js'
import db from '#infrastructure/master_db.js'

export class DbAuditAdapter implements AuditPort {
  async log(event: AuditEvent): Promise<void> {
    await db.table('audit_logs').insert({
      tenant_id: event.tenantId,
      actor_user_id: event.actorUserId ?? null,
      type: event.type,
      payload: JSON.stringify(event.payload ?? {}),
      created_at: new Date(),
    })
  }
}
