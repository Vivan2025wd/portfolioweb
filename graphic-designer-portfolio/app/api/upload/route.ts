import { NextResponse, type NextRequest } from 'next/server'
import { randomUUID } from 'crypto'
import sharp from 'sharp'
import { getVerifiedAdmin } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  DRAFTS_BUCKET,
  MAX_IMAGE_SIZE_BYTES,
  PUBLIC_BUCKET,
  isAllowedImageType,
} from '@/lib/utils/image'
import { getPublicStorageUrl, getSignedDraftUrl } from '@/lib/supabase/storage'

const MAX_UPLOAD_BYTES = MAX_IMAGE_SIZE_BYTES

function verifyMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    )
  }
  if (mimeType === 'image/webp') {
    return (
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    )
  }
  if (mimeType === 'image/avif') {
    return buf.toString('ascii', 4, 8) === 'ftyp'
  }
  if (mimeType === 'application/pdf') {
    return buf.toString('ascii', 0, 4) === '%PDF'
  }
  if (mimeType === 'image/svg+xml') {
    const head = buf.toString('utf8', 0, Math.min(buf.length, 512)).toLowerCase()
    return head.includes('<svg') && !head.includes('<script')
  }
  if (mimeType === 'image/x-icon' || mimeType === 'image/vnd.microsoft.icon') {
    return buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00
  }
  return false
}

export async function POST(request: NextRequest) {
  try {
    const adminUser = await getVerifiedAdmin()
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const purpose = String(formData.get('purpose') ?? 'project')
    const visibility = String(formData.get('visibility') ?? 'draft')
    const requestedMaxDim = Number(formData.get('maxDimension') ?? 2400)
    const maxDimension = Number.isFinite(requestedMaxDim)
      ? Math.min(Math.max(requestedMaxDim, 320), 3600)
      : 2400

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 })
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 10 MB.' },
        { status: 400 }
      )
    }

    const isResume = purpose === 'resume'
    const isBrandAsset = purpose === 'logo' || purpose === 'favicon'

    const allowedForPurpose =
      isResume
        ? file.type === 'application/pdf'
        : isBrandAsset
        ? isAllowedImageType(file.type) ||
          file.type === 'image/svg+xml' ||
          file.type === 'image/x-icon' ||
          file.type === 'image/vnd.microsoft.icon'
        : isAllowedImageType(file.type)

    if (!allowedForPurpose) {
      return NextResponse.json(
        {
          error: isResume
            ? 'Resume must be a PDF file.'
            : 'Unsupported file format. Supported formats: JPEG, PNG, WebP, and AVIF.',
        },
        { status: 400 }
      )
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer())
    if (!verifyMagicBytes(inputBuffer, file.type)) {
      return NextResponse.json(
        { error: 'File content does not match its declared file type.' },
        { status: 400 }
      )
    }

    const folder =
      purpose === 'profile' || purpose === 'resume' || purpose === 'logo' || purpose === 'favicon'
        ? 'brand'
        : 'projects'

    const bucket =
      folder === 'brand' || visibility === 'public' ? PUBLIC_BUCKET : DRAFTS_BUCKET

    let outputBuffer: Buffer = inputBuffer
    let outputMime = file.type
    let ext = 'bin'
    let width: number | null = null
    let height: number | null = null

    if (file.type === 'application/pdf') {
      ext = 'pdf'
    } else if (file.type === 'image/svg+xml') {
      ext = 'svg'
    } else if (file.type === 'image/x-icon' || file.type === 'image/vnd.microsoft.icon') {
      ext = 'ico'
    } else {
      // Optimize and resize raster artwork while preserving quality
      const pipeline = sharp(inputBuffer, { failOn: 'error' }).rotate().resize({
        width: maxDimension,
        height: maxDimension,
        fit: 'inside',
        withoutEnlargement: true,
      })

      if (file.type === 'image/avif') {
        outputBuffer = await pipeline.avif({ quality: 82 }).toBuffer()
        ext = 'avif'
      } else if (file.type === 'image/png') {
        outputBuffer = await pipeline.png({ compressionLevel: 9, palette: true }).toBuffer()
        ext = 'png'
      } else if (file.type === 'image/jpeg') {
        outputBuffer = await pipeline.jpeg({ quality: 90, mozjpeg: true }).toBuffer()
        ext = 'jpg'
      } else {
        outputBuffer = await pipeline.webp({ quality: 88 }).toBuffer()
        outputMime = 'image/webp'
        ext = 'webp'
      }

      const meta = await sharp(outputBuffer).metadata()
      width = meta.width ?? null
      height = meta.height ?? null
    }

    const storagePath = `${folder}/${Date.now()}-${randomUUID()}.${ext}`
    const admin = createAdminClient()

    const { error: uploadErr } = await admin.storage
      .from(bucket)
      .upload(storagePath, outputBuffer, {
        contentType: outputMime,
        cacheControl: bucket === PUBLIC_BUCKET ? '31536000' : '3600',
        upsert: false,
      })

    if (uploadErr) {
      return NextResponse.json(
        { error: `Storage upload failed: ${uploadErr.message}` },
        { status: 500 }
      )
    }

    const url =
      bucket === PUBLIC_BUCKET
        ? getPublicStorageUrl(storagePath)
        : (await getSignedDraftUrl(storagePath)) ?? ''

    return NextResponse.json({
      url,
      bucket,
      storagePath,
      mimeType: outputMime,
      size: outputBuffer.byteLength,
      width,
      height,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      { status: 500 }
    )
  }
}
