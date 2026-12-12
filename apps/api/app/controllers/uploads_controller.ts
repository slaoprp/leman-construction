import type { HttpContext } from '@adonisjs/core/http'
import { z } from 'zod'
import {
  R2UploadSigner,
  readR2ConfigFromEnv,
  type PresignedUpload,
} from '#infrastructure/adapters/r2_upload_signer.js'

/**
 * Uploads controller — produit des presigned URLs pour upload direct sur
 * Cloudflare R2 (S3-compatible).
 *
 *   POST /v1/uploads/presign  (auth + tenant)
 *     body: { filename, contentType, sizeBytes }
 *     → 200 { uploadUrl, publicUrl, expiresIn }
 *       Le browser PUT ensuite le fichier sur uploadUrl. publicUrl est
 *       l'URL publique lisible (R2 public access du bucket).
 *     → 400 si payload invalide / type interdit / taille > max
 *     → 503 si R2 non configuré (env vars manquantes)
 *
 * Le `tenantId` est lu depuis `ctx.container.make('organization')` (injecté
 * par `ResolveOrganizationMiddleware` — auth + membership server-validated).
 * L'objectKey est préfixé par tenant pour isolation.
 *
 * Pas d'écriture en DB ici : l'appelant enregistre l'URL R2 publique là où
 * il en a besoin.
 */

const MAX_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])

const presignSchema = z.object({
  filename: z.string().min(1, 'filename required').max(255),
  contentType: z.string().min(1, 'contentType required'),
  sizeBytes: z
    .number()
    .int('sizeBytes must be integer')
    .nonnegative('sizeBytes must be ≥ 0'),
})

export default class UploadsController {
  /** Factory injectable pour tests d'isolation. */
  constructor(
    private signerFactory: () => R2UploadSigner | null = () => {
      const config = readR2ConfigFromEnv()
      return config ? new R2UploadSigner(config) : null
    }
  ) {}

  public async presign({ request, response, container }: HttpContext) {
    const parsed = presignSchema.safeParse(request.body())
    if (!parsed.success) {
      return response.badRequest({ error: 'invalid_input', errors: parsed.error.flatten() })
    }
    const { filename, contentType, sizeBytes } = parsed.data

    if (!ALLOWED_TYPES.has(contentType)) {
      return response.badRequest({
        error: 'unsupported_content_type',
        allowed: Array.from(ALLOWED_TYPES),
      })
    }
    if (sizeBytes > MAX_SIZE_BYTES) {
      return response.badRequest({
        error: 'file_too_large',
        maxBytes: MAX_SIZE_BYTES,
      })
    }

    const signer = this.signerFactory()
    if (!signer) {
      return response.serviceUnavailable({
        error: 'r2_not_configured',
        message:
          'Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL in the root .env',
      })
    }

    const org = container.make('organization') as { id?: string } | undefined
    const tenantId = org?.id
    if (!tenantId) {
      return response.badRequest({ error: 'no_tenant_context' })
    }

    let result: PresignedUpload
    try {
      result = await signer.presign({
        tenantId,
        filename,
        contentType,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'sign_failed'
      return response.internalServerError({ error: 'sign_failed', message })
    }

    return response.ok({
      uploadUrl: result.uploadUrl,
      publicUrl: result.publicUrl,
      expiresIn: result.expiresIn,
    })
  }
}
