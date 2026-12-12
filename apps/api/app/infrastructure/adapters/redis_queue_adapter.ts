import { QueuePort } from '#core/ports/queue.port.js'
import { redisClient } from '../redis_client.js'

export class RedisQueueAdapter implements QueuePort {
  public async push(queueName: string, data: string): Promise<void> {
    await redisClient.lpush(queueName, data)
  }

  public async pop(queueName: string): Promise<string | null> {
    return await redisClient.rpop(queueName)
  }
}
