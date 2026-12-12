export interface MetricsPort {
  increment(name: string, value?: number): Promise<void>
  getQueueSize(queueName: string): Promise<number>
  getAll(prefix: string): Promise<Record<string, string>>
}
