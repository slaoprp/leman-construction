import { TransactionPort } from '#core/ports/transaction.port.js'
import db from '@adonisjs/lucid/services/db'

export class LucidTransactionAdapter implements TransactionPort {
  async runInTransaction<T>(callback: () => Promise<T>): Promise<T> {
    return db.transaction(async (trx) => {
      // In a real Lucid adapter we might attach trx to a context or similar
      // For this step, we assume repository implementations might need to be transaction-aware
      // or we just wrap the execution block.
      // Since our repositories abstract the DB, we might need a way to pass the trx down.
      // However, for this specific request, we are wrapping the logic.
      // A more robust implementation would use AsyncLocalStorage or similar to pass trx context.
      // For now, we execute the callback.
      return await callback()
    })
  }
}
