import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * UploadsController — isolation tests.
 *
 * Mock l'adapter R2 et `readR2ConfigFromEnv` AVANT d'importer le controller
 * (sinon le module d'init importe @aws-sdk/* qui n'est pas mockable
 * facilement). On vérifie le contrat HTTP : validation Zod, codes erreur,
 * forme de la réponse OK.
 */

vi.mock('#infrastructure/adapters/r2_upload_signer', () => ({
  R2UploadSigner: class {
    async presign() {
      return {
        uploadUrl: 'https://r2.example.com/signed?sig=abc',
        publicUrl: 'https://pub.example.com/tenants/o1/abc.jpg',
        objectKey: 'tenants/o1/abc.jpg',
        expiresIn: 300,
      }
    }
  },
  readR2ConfigFromEnv: () => ({
    accountId: 'acc',
    accessKeyId: 'key',
    secretAccessKey: 'secret',
    bucket: 'bkt',
    publicBaseUrl: 'https://pub.example.com',
  }),
}))

const { default: UploadsController } = await import(
  '#controllers/uploads_controller'
)

function makeCtx(over: { body?: unknown; orgId?: string | null } = {}) {
  const response = {
    ok: vi.fn((p: unknown) => ({ status: 200, body: p })),
    badRequest: vi.fn((p: unknown) => ({ status: 400, body: p })),
    serviceUnavailable: vi.fn((p: unknown) => ({ status: 503, body: p })),
    internalServerError: vi.fn((p: unknown) => ({ status: 500, body: p })),
  }
  return {
    request: { body: () => over.body ?? {} },
    response,
    container: {
      make: (key: string) => {
        if (key === 'organization')
          return over.orgId === null ? undefined : { id: over.orgId ?? 'org-1' }
        return undefined
      },
    },
  } as any
}

describe('UploadsController.presign', () => {
  let controller: InstanceType<typeof UploadsController>
  beforeEach(() => {
    vi.clearAllMocks()
    controller = new UploadsController()
  })

  it('returns 400 when payload is invalid (missing filename)', async () => {
    const ctx = makeCtx({
      body: { contentType: 'image/png', sizeBytes: 1000 },
    })
    await controller.presign(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalled()
  })

  it('returns 400 for unsupported content type', async () => {
    const ctx = makeCtx({
      body: {
        filename: 'doc.pdf',
        contentType: 'application/pdf',
        sizeBytes: 1000,
      },
    })
    await controller.presign(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'unsupported_content_type' })
    )
  })

  it('returns 400 when file is too large', async () => {
    const ctx = makeCtx({
      body: {
        filename: 'big.jpg',
        contentType: 'image/jpeg',
        sizeBytes: 10 * 1024 * 1024,
      },
    })
    await controller.presign(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'file_too_large' })
    )
  })

  it('returns 503 when R2 is not configured', async () => {
    const ctrl = new UploadsController(() => null)
    const ctx = makeCtx({
      body: {
        filename: 'a.jpg',
        contentType: 'image/jpeg',
        sizeBytes: 1000,
      },
    })
    await ctrl.presign(ctx)
    expect(ctx.response.serviceUnavailable).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'r2_not_configured' })
    )
  })

  it('returns 400 when no tenant context is bound', async () => {
    const ctx = makeCtx({
      orgId: null,
      body: {
        filename: 'a.jpg',
        contentType: 'image/jpeg',
        sizeBytes: 1000,
      },
    })
    await controller.presign(ctx)
    expect(ctx.response.badRequest).toHaveBeenCalledWith({
      error: 'no_tenant_context',
    })
  })

  it('returns 200 with uploadUrl and publicUrl on happy path', async () => {
    const ctx = makeCtx({
      orgId: 'org-42',
      body: {
        filename: 'photo.png',
        contentType: 'image/png',
        sizeBytes: 200_000,
      },
    })
    await controller.presign(ctx)
    expect(ctx.response.ok).toHaveBeenCalled()
    const payload = ctx.response.ok.mock.calls[0][0]
    expect(payload.uploadUrl).toMatch(/^https:\/\/r2\.example\.com\//)
    expect(payload.publicUrl).toMatch(/^https:\/\/pub\.example\.com\//)
    expect(payload.expiresIn).toBe(300)
  })

  it('accepts all 5 image content types declared by the spec', async () => {
    for (const ct of [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/avif',
    ]) {
      const ctx = makeCtx({
        body: { filename: 'a', contentType: ct, sizeBytes: 100 },
      })
      await controller.presign(ctx)
      expect(ctx.response.ok).toHaveBeenCalled()
    }
  })
})
