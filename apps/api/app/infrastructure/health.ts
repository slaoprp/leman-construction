import db from './master_db.js'
import { redisClient } from './redis_client.js'
import { s3Client } from './s3.js'
import { logger } from './logger.js'

/**
 * La sonde de santé : chaque dépendance, nommée, et bornée dans le temps.
 *
 * Sans borne, une dépendance qui ne répond pas — Redis éteint, `ping()` qui
 * attend la reconnexion — faisait pendre `/health` indéfiniment : la
 * plateforme lisait un délai dépassé et ne savait pas lequel des quatre
 * tombait. Une sonde qui ne répond pas ne nomme rien.
 *
 * `tenant_sample` vaut `null` : aucun locataire témoin n'est configuré dans la
 * template, et la sonde ne dit pas « vrai » pour ce qu'elle n'a pas vérifié.
 */
export async function checkHealth({ timeoutMs = 2000 }: { timeoutMs?: number } = {}) {
  const result = {
    ok: true,
    master_db: false,
    redis: false,
    s3: false,
    tenant_sample: null as boolean | null,
  }

  const probe = async (name: 'master_db' | 'redis' | 's3', check: () => Promise<unknown>) => {
    try {
      await withTimeout(check(), timeoutMs, name)
      result[name] = true
    } catch (error) {
      logger.error({ err: error }, `Health check failed for ${name}`)
      result.ok = false
    }
  }

  await Promise.all([
    probe('master_db', () => db.rawQuery('SELECT 1')),
    probe('redis', async () => {
      await redisClient.ping()
      await redisClient.info()
    }),
    probe('s3', () => s3Client.listBuckets().promise()),
  ])

  return result
}

function withTimeout<T>(work: Promise<T>, ms: number, name: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${name} n'a pas répondu en ${ms} ms`)), ms)
  })
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer))
}
