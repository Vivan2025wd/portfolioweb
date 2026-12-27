'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { DRAFTS_BUCKET, PUBLIC_BUCKET } from '@/lib/utils/image'
import {
  getPublicStorageUrl,
  getSignedDraftUrl,
  safeDeleteStorageObject,
} from '@/lib/supabase/storage'
import type { ActionResult, MediaAsset } from '@/lib/types'

async function listBucketFiles(
  bucket: 'portfolio-public' | 'portfolio-drafts',
  prefix = ''
): Promise<
  Array<{
    name: string
    path: string
    size: number
    mimeType: string
    createdAt: string
  }>
> {
  const admin = createAdminClient()
  const { data: items, error } = await admin.storage.from(bucket).list(prefix, {
    limit: 200,
    sortBy: { column: 'created_at', order: 'desc' },
  })

  if (error || !items) return []

  const results: Array<{
    name: string
    path: string
    size: number
    mimeType: string
    createdAt: string
  }> = []

  for (const item of items) {
    if (!item.name || item.name === '.emptyFolderPlaceholder') continue
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name
    if (item.id === null) {
      const nested = await listBucketFiles(bucket, fullPath)
      results.push(...nested)
    } else {
      const metadata = (item.metadata ?? {}) as Record<string, unknown>
      results.push({
        name: item.name,
        path: fullPath,
        size: Number(metadata.size ?? 0),
        mimeType: String(metadata.mimetype ?? 'application/octet-stream'),
        createdAt: item.created_at ?? new Date().toISOString(),
      })
    }
  }

  return results
}

export async function getMediaLibrary(): Promise<ActionResult<MediaAsset[]>> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()

    const [publicFiles, draftFiles, { data: projects }, { data: projectImages }, { data: profiles }, { data: settings }] =
      await Promise.all([
        listBucketFiles(PUBLIC_BUCKET),
        listBucketFiles(DRAFTS_BUCKET),
        admin.from('projects').select('id, title, cover_image'),
        admin.from('project_images').select('project_id, url, storage_path, bucket'),
        admin.from('designer_profile').select('profile_image, resume_url'),
        admin.from('website_settings').select('logo_url, favicon_url'),
      ])

    const projectMap = new Map<string, string>()
    for (const p of projects ?? []) projectMap.set(p.id, p.title)

    const assets: MediaAsset[] = []

    const buildUsage = (bucket: 'portfolio-public' | 'portfolio-drafts', path: string) => {
      const usedProjectsMap = new Map<string, string>()
      for (const p of projects ?? []) {
        if (p.cover_image?.includes(`/${bucket}/${path}`)) {
          usedProjectsMap.set(p.id, p.title)
        }
      }
      for (const img of projectImages ?? []) {
        if (
          (img.storage_path === path && img.bucket === bucket) ||
          img.url.includes(`/${bucket}/${path}`)
        ) {
          const title = projectMap.get(img.project_id) ?? 'Untitled Project'
          usedProjectsMap.set(img.project_id, title)
        }
      }

      const usedInProfileOrSettings =
        bucket === PUBLIC_BUCKET &&
        ((profiles ?? []).some(
          (pr) => pr.profile_image?.includes(path) || pr.resume_url?.includes(path)
        ) ||
          (settings ?? []).some(
            (st) => st.logo_url?.includes(path) || st.favicon_url?.includes(path)
          ))

      return {
        usedInProjects: Array.from(usedProjectsMap.entries()).map(([id, title]) => ({
          id,
          title,
        })),
        usedInProfileOrSettings,
      }
    }

    for (const file of publicFiles) {
      const usage = buildUsage(PUBLIC_BUCKET, file.path)
      assets.push({
        ...file,
        bucket: PUBLIC_BUCKET,
        url: getPublicStorageUrl(file.path),
        ...usage,
      })
    }

    for (const file of draftFiles) {
      const signed = await getSignedDraftUrl(file.path)
      const usage = buildUsage(DRAFTS_BUCKET, file.path)
      assets.push({
        ...file,
        bucket: DRAFTS_BUCKET,
        url: signed ?? '',
        ...usage,
      })
    }

    return { success: true, data: assets }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load media library.',
    }
  }
}

export async function deleteMediaAsset(
  bucket: 'portfolio-public' | 'portfolio-drafts',
  path: string
): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const deleted = await safeDeleteStorageObject(bucket, path)
    if (!deleted) {
      return {
        success: false,
        error:
          'This file is still referenced by a project, profile, or website setting. Remove its references first.',
      }
    }

    revalidatePath('/admin/media')
    return { success: true }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to delete media asset.',
    }
  }
}
