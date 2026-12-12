import { TransactionPort } from '#core/ports/transaction.port'

export class MockTransaction implements TransactionPort {
  async runInTransaction<T>(callback: () => Promise<T>): Promise<T> {
    return callback()
  }
}
