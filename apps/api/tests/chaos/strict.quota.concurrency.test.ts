import { describe, it, expect, vi } from 'vitest'
import { StrictQuotaService } from '#core/metering/strict.quota.service'
import { QuotaReservationPort } from '#core/ports/quota.reservation.port'

describe('Chaos: Strict Quota Concurrency', () => {
    
    class AtomicMockReservation implements QuotaReservationPort {
        private current = 0
        
        async reserve({ amount, limit }: { amount: number, limit: number }) {
            // Simulate atomic check and increment
            if (this.current + amount > limit) {
                return { isAllowed: false, remaining: Math.max(limit - this.current, 0) }
            }
            this.current += amount
            return { isAllowed: true, remaining: limit - this.current }
        }
    }

    it('should not exceed limit under concurrency with atomic reservation', async () => {
        const limit = 10
        const calls = 50
        const reservation = new AtomicMockReservation()
        const service = new StrictQuotaService(reservation)

        const results = await Promise.all(
            Array.from({ length: calls }).map(() =>
                service.consume({
                    tenantId: 't1',
                    metric: 'pdf',
                    amount: 1,
                    limit
                })
            )
        )

        const successCount = results.filter(r => r.isAllowed).length
        const failedCount = results.filter(r => !r.isAllowed).length

        expect(successCount).toBe(limit)
        expect(failedCount).toBe(calls - limit)
    })
})
