import { AuditEvent } from './audit.types.js'

export interface AuditPort {
  log(event: AuditEvent): Promise<void>
}
