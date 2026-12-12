import { MetricsPort } from '#core/ports/metrics.port.js'
import { redisClient } from '../redis_client.js'

export class RedisMetricsAdapter implements MetricsPort {
  private prefix = 'metering:metrics'

  public async increment(name: string, value: number = 1): Promise<void> {
    await redisClient.hincrby(this.prefix, name, value)
  }

  public async getQueueSize(queueName: string): Promise<number> {
    return await redisClient.llen(queueName)
  }

  public async getAll(prefix: string): Promise<Record<string, string>> {
     return await redisClient.hgetall(prefix || this.prefix)
  }
}
