export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export const PUBLIC_BUCKET = 'portfolio-public'
export const DRAFTS_BUCKET = 'portfolio-drafts'

export function isAllowedImageType(mimeType: string): boolean {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)
}

export interface ParsedStorageUrl {
  bucket: 'portfolio-public' | 'portfolio-drafts'
  path: string
}

/**
 * Extracts Supabase Storage bucket and object path from a public or signed URL.
 */
export function parseStorageUrl(url: string | null | undefined): ParsedStorageUrl | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const publicPrefix = `/storage/v1/object/public/`
    const signPrefix = `/storage/v1/object/sign/`

    let remainder: string | null = null
    if (parsed.pathname.includes(publicPrefix)) {
      remainder = parsed.pathname.split(publicPrefix)[1] ?? null
    } else if (parsed.pathname.includes(signPrefix)) {
      remainder = parsed.pathname.split(signPrefix)[1] ?? null
    }

    if (!remainder) return null
    const slashIdx = remainder.indexOf('/')
    if (slashIdx <= 0) return null

    const bucket = remainder.slice(0, slashIdx)
    const path = decodeURIComponent(remainder.slice(slashIdx + 1))

    if (bucket !== PUBLIC_BUCKET && bucket !== DRAFTS_BUCKET) return null
    return { bucket, path }
  } catch {
    return null
  }
}

/**
 * Converts a hex color like #E85D2A to space-separated HSL values ("16 80% 54%")
 * matching the CSS variable format used in globals.css.
 */
export function hexToHslTuple(hex: string | null | undefined): string | null {
  if (!hex) return null
  const clean = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null

  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h /= 6
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}
