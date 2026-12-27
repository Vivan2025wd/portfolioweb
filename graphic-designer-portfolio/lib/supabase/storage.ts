import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'
import { DRAFTS_BUCKET, PUBLIC_BUCKET, parseStorageUrl } from '@/lib/utils/image'

/**
 * Generates a short-lived signed URL for private draft media so the admin
 * can preview draft projects without exposing draft assets publicly.
 */
export async function getSignedDraftUrl(storagePath: string, expiresInSeconds = 3600): Promise<string | null> {
  const admin = createAdminClient()
  const { data, error } = await admin.storage
    .from(DRAFTS_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds)

  if (error || !data?.signedUrl) return null
  return data.signedUrl
}

/**
 * Returns the public URL for an asset in `portfolio-public`.
 */
export function getPublicStorageUrl(storagePath: string): string {
  const admin = createAdminClient()
  const { data } = admin.storage.from(PUBLIC_BUCKET).getPublicUrl(storagePath)
  return data.publicUrl
}

/**
 * Resolves a displayable URL for an image row in admin contexts (returns public
 * URL for public bucket, or fresh signed URL for private draft bucket).
 */
export async function resolveAdminMediaUrl(
  url: string,
  bucket?: string | null,
  storagePath?: string | null
): Promise<string> {
  const parsed = parseStorageUrl(url)
  const resolvedBucket = bucket ?? parsed?.bucket
  const resolvedPath = storagePath ?? parsed?.path

  if (resolvedBucket === DRAFTS_BUCKET && resolvedPath) {
    const signed = await getSignedDraftUrl(resolvedPath)
    if (signed) return signed
  }
  return url
}

/**
 * Moves or copies an object between `portfolio-drafts` and `portfolio-public`.
 * When promoting to public, copies to `portfolio-public` and removes from
 * `portfolio-drafts` only if no other draft project references that draft path.
 */
export async function syncStorageAssetVisibility(
  currentUrl: string,
  targetBucket: 'portfolio-public' | 'portfolio-drafts',
  excludeProjectId?: string
): Promise<{ url: string; bucket: 'portfolio-public' | 'portfolio-drafts'; storagePath: string | null }> {
  const parsed = parseStorageUrl(currentUrl)
  if (!parsed) {
    return { url: currentUrl, bucket: targetBucket, storagePath: null }
  }

  if (parsed.bucket === targetBucket) {
    if (targetBucket === PUBLIC_BUCKET) {
      return {
        url: getPublicStorageUrl(parsed.path),
        bucket: PUBLIC_BUCKET,
        storagePath: parsed.path,
      }
    }
    const signed = await getSignedDraftUrl(parsed.path)
    return {
      url: signed ?? currentUrl,
      bucket: DRAFTS_BUCKET,
      storagePath: parsed.path,
    }
  }

  const admin = createAdminClient()

  // Download from source bucket and upload to target bucket
  const { data: downloaded, error: dlErr } = await admin.storage
    .from(parsed.bucket)
    .download(parsed.path)

  if (dlErr || !downloaded) {
    return { url: currentUrl, bucket: parsed.bucket, storagePath: parsed.path }
  }

  const arrayBuffer = await downloaded.arrayBuffer()
  const { error: upErr } = await admin.storage
    .from(targetBucket)
    .upload(parsed.path, arrayBuffer, {
      contentType: downloaded.type || 'image/webp',
      upsert: true,
    })

  if (upErr) {
    return { url: currentUrl, bucket: parsed.bucket, storagePath: parsed.path }
  }

  // Safely clean up old bucket copy only if no other record references it
  await safeDeleteStorageObject(parsed.bucket, parsed.path, excludeProjectId)

  if (targetBucket === PUBLIC_BUCKET) {
    return {
      url: getPublicStorageUrl(parsed.path),
      bucket: PUBLIC_BUCKET,
      storagePath: parsed.path,
    }
  }

  const signed = await getSignedDraftUrl(parsed.path)
  return {
    url: signed ?? currentUrl,
    bucket: DRAFTS_BUCKET,
    storagePath: parsed.path,
  }
}

/**
 * Deletes a file from Supabase Storage ONLY if no other project, project_image,
 * designer_profile, or website_settings row references that same path.
 */
export async function safeDeleteStorageObject(
  bucket: 'portfolio-public' | 'portfolio-drafts',
  storagePath: string,
  excludeProjectId?: string
): Promise<boolean> {
  if (!storagePath) return false
  const admin = createAdminClient()

  // Check project_images by storage_path or URL
  let imgByPathQuery = admin
    .from('project_images')
    .select('id, project_id, url, storage_path, bucket')
    .eq('storage_path', storagePath)

  if (excludeProjectId) {
    imgByPathQuery = imgByPathQuery.neq('project_id', excludeProjectId)
  }

  const { data: imagesByPath } = await imgByPathQuery
  if (imagesByPath && imagesByPath.some((img) => img.bucket === bucket)) {
    return false
  }

  let imgByUrlQuery = admin
    .from('project_images')
    .select('id, project_id, url, bucket')
    .ilike('url', `%${storagePath}%`)

  if (excludeProjectId) {
    imgByUrlQuery = imgByUrlQuery.neq('project_id', excludeProjectId)
  }

  const { data: imagesByUrl } = await imgByUrlQuery
  if (imagesByUrl && imagesByUrl.some((img) => img.url.includes(`/${bucket}/${storagePath}`))) {
    return false
  }

  // Check projects.cover_image
  let projQuery = admin
    .from('projects')
    .select('id, cover_image')
    .ilike('cover_image', `%${storagePath}%`)

  if (excludeProjectId) {
    projQuery = projQuery.neq('id', excludeProjectId)
  }

  const { data: otherProjects } = await projQuery
  if (otherProjects && otherProjects.some((p) => p.cover_image?.includes(`/${bucket}/${storagePath}`))) {
    return false
  }

  // Check designer_profile & website_settings
  if (bucket === PUBLIC_BUCKET) {
    const [{ data: profiles }, { data: settings }] = await Promise.all([
      admin.from('designer_profile').select('profile_image, resume_url'),
      admin.from('website_settings').select('logo_url, favicon_url'),
    ])

    const usedInProfile = (profiles ?? []).some(
      (p) => p.profile_image?.includes(storagePath) || p.resume_url?.includes(storagePath)
    )
    const usedInSettings = (settings ?? []).some(
      (s) => s.logo_url?.includes(storagePath) || s.favicon_url?.includes(storagePath)
    )
    if (usedInProfile || usedInSettings) return false
  }

  const { error } = await admin.storage.from(bucket).remove([storagePath])
  return !error
}
