export interface AuditEvent {
  /**
   * Tenant the event belongs to. Nullable for cross-tenant events such as
   * user registration (the user may not have joined an org yet).
   */
  tenantId: string | null
  /**
   * Optional attribution to the user who triggered the event.
   */
  actorUserId?: string | null
  /**
   * Free-form event type — convention `domain.action` (e.g.
   * `organization.created`, `user.registered`, `recipe.created`).
   */
  type: string
  /**
   * Arbitrary structured payload (serialized to jsonb).
   */
  payload?: unknown
}
