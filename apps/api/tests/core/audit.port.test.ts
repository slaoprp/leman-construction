import { describe, it, expect } from 'vitest'
import { AuditPort } from '#core/observability/audit.port'

describe('AuditPort contract', () => {
    it('should define log method', () => {
        const audit: AuditPort = {
            log: async () => { }
        }

        expect(typeof audit.log).toBe('function')
    })
})
