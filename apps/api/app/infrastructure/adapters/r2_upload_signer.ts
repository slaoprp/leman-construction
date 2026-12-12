import { randomBytes } from 'node:crypto'
import { S3Client } from '@aws-sdk/client-s3'
import { PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

/**
 * Cloudflare R2 upload signer (S3-compatible).
 *
 * R2 expose une API S3 sur `https://<account-id>.r2.cloudflarestorage.com`.
 * On utilise `@aws-sdk/client-s3` + le presigner pour générer une URL
 * signée que le browser utilise pour PUT directement le fichier — l'API
 * ne voit jamais le binaire, donc bandwidth backend nul.
 *
 * `publicUrl` = URL publique lisible (R2 public access du bucket activé,
 * ou custom domain mappé). C'est ce qu'on stocke dans le contenu
 * publié (`photoUrl`).
 *
 * Si une des env vars est manquante : `isConfigured()` retourne false et
 * `presign()` jette. Le controller renvoie alors 503.
 */
export interface PresignedUpload {
  uploadUrl: string
  publicUrl: string
  objectKey: string
  expiresIn: number
}

export interface R2Config {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  bucket: string
  publicBaseUrl: string
}

/** Lit la config depuis l'env (process.env). Retourne null si incomplète. */
export function readR2ConfigFromEnv(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID
  const accessKeyId = process.env.R2_ACCESS_KEY_ID
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
  const bucket = process.env.R2_BUCKET
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBaseUrl) {
    return null
  }
  return { accountId, accessKeyId, secretAccessKey, bucket, publicBaseUrl }
}

export class R2UploadSigner {
  private client: S3Client

  constructor(private config: R2Config) {
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    })
  }

  /**
   * Génère une presigned URL pour uploader un fichier.
   *
   * `objectKey` est un chemin déterministe-mais-unique : préfixe tenant
   * (`tenants/<orgId>/`) + nom dérivé d'un random + extension du filename.
   * Évite les collisions et garantit qu'un tenant ne peut pas overrider
   * les fichiers d'un autre tenant (route protégée par auth + tenant
   * resolution, mais on ceinture-bretelle ici).
   */
  async presign(input: {
    tenantId: string
    filename: string
    contentType: string
    expiresInSeconds?: number
  }): Promise<PresignedUpload> {
    const ext = guessExtension(input)
    const id = randomBytes(12).toString('hex')
    const objectKey = `tenants/${input.tenantId}/${id}${ext}`
    const expiresIn = input.expiresInSeconds ?? 60 * 5 // 5 min

    const command = new PutObjectCommand({
      Bucket: this.config.bucket,
      Key: objectKey,
      ContentType: input.contentType,
    })
    const uploadUrl = await getSignedUrl(this.client, command, { expiresIn })

    const publicBase = this.config.publicBaseUrl.replace(/\/+$/, '')
    const publicUrl = `${publicBase}/${objectKey}`

    return { uploadUrl, publicUrl, objectKey, expiresIn }
  }
}

function guessExtension({ filename, contentType }: { filename: string; contentType: string }): string {
  const m = filename.toLowerCase().match(/\.[a-z0-9]+$/)
  if (m) return m[0]
  // Fallback depuis le content-type.
  const map: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/avif': '.avif',
  }
  return map[contentType] ?? ''
}
