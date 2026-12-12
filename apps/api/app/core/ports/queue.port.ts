export interface QueuePort {
  push(queueName: string, data: string): Promise<void>
  pop(queueName: string): Promise<string | null>
}
