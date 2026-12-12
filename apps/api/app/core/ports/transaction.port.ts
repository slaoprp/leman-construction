export interface TransactionPort {
  /**
   * Executes the callback within a transaction.
   * If the callback resolves, the transaction is committed.
   * If the callback rejects, the transaction is rolled back.
   */
  runInTransaction<T>(callback: () => Promise<T>): Promise<T>
}
