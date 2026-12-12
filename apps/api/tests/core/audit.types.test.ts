import { describe, it, expect } from 'vitest'
import { AuditEvent } from '#core/observability/audit.types'

describe('Audit Event Types', () => {
  it('should define valid audit event', () => {
    const event: AuditEvent = {
      tenantId: 'tenant_1',
      type: 'test_event',
      payload: { key: 'value' },
    }

    expect(event.tenantId).toBe('tenant_1')
    expect(event.type).toBe('test_event')
    expect((event.payload as any).key).toBe('value')
  })

  it('allows tenantId null (events not bound to a tenant, e.g. user.registered)', () => {
    const event: AuditEvent = {
      tenantId: null,
      type: 'user.registered',
    }

    expect(event.tenantId).toBeNull()
  })

  it('allows actorUserId for attribution (C3.2)', () => {
    const event: AuditEvent = {
      tenantId: 'tenant_1',
      actorUserId: 'user_42',
      type: 'organization.created',
      payload: { name: 'Acme' },
    }

    expect(event.actorUserId).toBe('user_42')
  })
})
