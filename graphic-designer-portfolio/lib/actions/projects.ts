'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  projectSchema,
  type ProjectFormValues,
  type ProjectImageInput,
} from '@/lib/validations/project'
import { sanitizePlainText, sanitizeSafeUrl } from '@/lib/utils/sanitize'
import {
  DRAFTS_BUCKET,
  PUBLIC_BUCKET,
  parseStorageUrl,
} from '@/lib/utils/image'
import {
  safeDeleteStorageObject,
  syncStorageAssetVisibility,
} from '@/lib/supabase/storage'
import type { ActionResult, Project } from '@/lib/types'

function revalidateProjectPaths(slug?: string) {
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath('/sitemap.xml')
  if (slug) revalidatePath(`/projects/${slug}`)
  revalidatePath('/admin/dashboard')
  revalidatePath('/admin/projects')
  revalidatePath('/admin/media')
}

async function syncProjectMedia(
  status: 'draft' | 'published',
  coverImage: string | null | undefined,
  images: ProjectImageInput[],
  projectId?: string
): Promise<{
  coverImage: string | null
  images: Array<ProjectImageInput & { storage_path: string | null; bucket: 'portfolio-public' | 'portfolio-drafts' }>
}> {
  const targetBucket = status === 'published' ? PUBLIC_BUCKET : DRAFTS_BUCKET

  let syncedCover = coverImage || null
  if (syncedCover) {
    const res = await syncStorageAssetVisibility(syncedCover, targetBucket, projectId)
    syncedCover = res.url
  }

  const syncedImages = await Promise.all(
    images.map(async (img, idx) => {
      const res = await syncStorageAssetVisibility(img.url, targetBucket, projectId)
      return {
        ...img,
        url: res.url,
        bucket: res.bucket,
        storage_path: res.storagePath ?? img.storage_path ?? null,
        sort_order: idx,
      }
    })
  )

  return { coverImage: syncedCover, images: syncedImages }
}

export async function createProject(
  values: ProjectFormValues
): Promise<ActionResult<Project>> {
  try {
    await requireAdminAction()
    const parsed = projectSchema.safeParse(values)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid project data.' }
    }

    const admin = createAdminClient()
    const data = parsed.data

    const { coverImage, images } = await syncProjectMedia(
      data.status,
      data.cover_image,
      data.images
    )

    const { data: created, error } = await admin
      .from('projects')
      .insert({
        title: sanitizePlainText(data.title),
        slug: data.slug,
        short_desc: data.short_desc ? sanitizePlainText(data.short_desc) : null,
        description: data.description ? sanitizePlainText(data.description) : null,
        objectives: data.objectives ? sanitizePlainText(data.objectives) : null,
        creative_process: data.creative_process ? sanitizePlainText(data.creative_process) : null,
        category_id: data.category_id || null,
        client_name: data.client_name ? sanitizePlainText(data.client_name) : null,
        completed_at: data.completed_at || null,
        tools: data.tools.map((t) => sanitizePlainText(t)).filter(Boolean),
        cover_image: coverImage,
        external_url: sanitizeSafeUrl(data.external_url),
        featured: data.featured,
        status: data.status,
        sort_order: data.sort_order ?? 0,
        seo_title: data.seo_title ? sanitizePlainText(data.seo_title) : null,
        seo_description: data.seo_description ? sanitizePlainText(data.seo_description) : null,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'A project with this slug already exists. Choose a unique slug.' }
      }
      return { success: false, error: error.message }
    }

    if (images.length > 0) {
      const { error: imgErr } = await admin.from('project_images').insert(
        images.map((img, index) => ({
          project_id: created.id,
          url: img.url,
          storage_path: img.storage_path,
          bucket: img.bucket,
          alt_text: img.alt_text ? sanitizePlainText(img.alt_text) : null,
          sort_order: index,
        }))
      )
      if (imgErr) return { success: false, error: imgErr.message }
    }

    revalidateProjectPaths(created.slug)
    return { success: true, data: created }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create project.' }
  }
}

export async function updateProject(
  id: string,
  values: ProjectFormValues
): Promise<ActionResult<Project>> {
  try {
    await requireAdminAction()
    const parsed = projectSchema.safeParse(values)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid project data.' }
    }

    const admin = createAdminClient()
    const { data: existing } = await admin
      .from('projects')
      .select('slug, cover_image')
      .eq('id', id)
      .maybeSingle()

    if (!existing) {
      return { success: false, error: 'Project not found.' }
    }

    const { data: previousImages } = await admin
      .from('project_images')
      .select('url, storage_path, bucket')
      .eq('project_id', id)

    const data = parsed.data
    const { coverImage, images } = await syncProjectMedia(
      data.status,
      data.cover_image,
      data.images,
      id
    )

    const { data: updated, error } = await admin
      .from('projects')
      .update({
        title: sanitizePlainText(data.title),
        slug: data.slug,
        short_desc: data.short_desc ? sanitizePlainText(data.short_desc) : null,
        description: data.description ? sanitizePlainText(data.description) : null,
        objectives: data.objectives ? sanitizePlainText(data.objectives) : null,
        creative_process: data.creative_process ? sanitizePlainText(data.creative_process) : null,
        category_id: data.category_id || null,
        client_name: data.client_name ? sanitizePlainText(data.client_name) : null,
        completed_at: data.completed_at || null,
        tools: data.tools.map((t) => sanitizePlainText(t)).filter(Boolean),
        cover_image: coverImage,
        external_url: sanitizeSafeUrl(data.external_url),
        featured: data.featured,
        status: data.status,
        sort_order: data.sort_order ?? 0,
        seo_title: data.seo_title ? sanitizePlainText(data.seo_title) : null,
        seo_description: data.seo_description ? sanitizePlainText(data.seo_description) : null,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'Another project already uses this slug.' }
      }
      return { success: false, error: error.message }
    }

    // Replace gallery rows cleanly with current ordered list
    await admin.from('project_images').delete().eq('project_id', id)
    if (images.length > 0) {
      const { error: imgErr } = await admin.from('project_images').insert(
        images.map((img, index) => ({
          project_id: id,
          url: img.url,
          storage_path: img.storage_path,
          bucket: img.bucket,
          alt_text: img.alt_text ? sanitizePlainText(img.alt_text) : null,
          sort_order: index,
        }))
      )
      if (imgErr) return { success: false, error: imgErr.message }
    }

    // Clean up removed storage objects safely (only if unused anywhere else)
    const activePaths = new Set<string>()
    if (coverImage) {
      const parsedCover = parseStorageUrl(coverImage)
      if (parsedCover) activePaths.add(`${parsedCover.bucket}:${parsedCover.path}`)
    }
    for (const img of images) {
      if (img.storage_path) activePaths.add(`${img.bucket}:${img.storage_path}`)
    }

    for (const prev of previousImages ?? []) {
      const p = prev.storage_path
      const b = prev.bucket as 'portfolio-public' | 'portfolio-drafts'
      if (p && !activePaths.has(`${b}:${p}`)) {
        await safeDeleteStorageObject(b, p, id)
      }
    }
    if (existing.cover_image && existing.cover_image !== coverImage) {
      const parsedOld = parseStorageUrl(existing.cover_image)
      if (parsedOld && !activePaths.has(`${parsedOld.bucket}:${parsedOld.path}`)) {
        await safeDeleteStorageObject(parsedOld.bucket, parsedOld.path, id)
      }
    }

    revalidateProjectPaths(existing.slug)
    revalidateProjectPaths(updated.slug)
    revalidatePath(`/admin/projects/${id}/edit`)
    return { success: true, data: updated }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update project.' }
  }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()

    const { data: project } = await admin
      .from('projects')
      .select('slug, cover_image')
      .eq('id', id)
      .maybeSingle()

    if (!project) {
      return { success: false, error: 'Project not found.' }
    }

    const { data: imgs } = await admin
      .from('project_images')
      .select('url, storage_path, bucket')
      .eq('project_id', id)

    const { error } = await admin.from('projects').delete().eq('id', id)
    if (error) return { success: false, error: error.message }

    // Safely remove unreferenced storage objects
    if (project.cover_image) {
      const parsedCover = parseStorageUrl(project.cover_image)
      if (parsedCover) {
        await safeDeleteStorageObject(parsedCover.bucket, parsedCover.path, id)
      }
    }

    for (const img of imgs ?? []) {
      if (img.storage_path) {
        await safeDeleteStorageObject(
          img.bucket as 'portfolio-public' | 'portfolio-drafts',
          img.storage_path,
          id
        )
      }
    }

    revalidateProjectPaths(project.slug)
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete project.' }
  }
}

export async function duplicateProject(id: string): Promise<ActionResult<Project>> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()

    const { data: source } = await admin
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (!source) {
      return { success: false, error: 'Source project not found.' }
    }

    const { data: sourceImages } = await admin
      .from('project_images')
      .select('*')
      .eq('project_id', id)
      .order('sort_order', { ascending: true })

    // Find unique slug
    let candidateSlug = `${source.slug}-copy`
    let suffix = 2
    while (true) {
      const { data: clash } = await admin
        .from('projects')
        .select('id')
        .eq('slug', candidateSlug)
        .maybeSingle()
      if (!clash) break
      candidateSlug = `${source.slug}-copy-${suffix}`
      suffix += 1
    }

    const { data: cloned, error } = await admin
      .from('projects')
      .insert({
        title: `${source.title} (Copy)`,
        slug: candidateSlug,
        short_desc: source.short_desc,
        description: source.description,
        objectives: source.objectives,
        creative_process: source.creative_process,
        category_id: source.category_id,
        client_name: source.client_name,
        completed_at: source.completed_at,
        tools: source.tools,
        cover_image: source.cover_image,
        external_url: source.external_url,
        featured: false,
        status: 'draft',
        sort_order: source.sort_order + 1,
        seo_title: source.seo_title,
        seo_description: source.seo_description,
      })
      .select()
      .single()

    if (error) return { success: false, error: error.message }

    if (sourceImages && sourceImages.length > 0) {
      await admin.from('project_images').insert(
        sourceImages.map((img) => ({
          project_id: cloned.id,
          url: img.url,
          storage_path: img.storage_path,
          bucket: img.bucket,
          alt_text: img.alt_text,
          sort_order: img.sort_order,
        }))
      )
    }

    revalidateProjectPaths()
    return { success: true, data: cloned }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to duplicate project.' }
  }
}

export async function toggleProjectStatus(
  id: string,
  nextStatus: 'draft' | 'published'
): Promise<ActionResult<Project>> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()

    const { data: project } = await admin
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (!project) return { success: false, error: 'Project not found.' }

    const { data: imgs } = await admin
      .from('project_images')
      .select('*')
      .eq('project_id', id)
      .order('sort_order', { ascending: true })

    const { coverImage, images } = await syncProjectMedia(
      nextStatus,
      project.cover_image,
      (imgs ?? []).map((img) => ({
        id: img.id,
        url: img.url,
        storage_path: img.storage_path,
        bucket: (img.bucket as 'portfolio-public' | 'portfolio-drafts') ?? 'portfolio-drafts',
        alt_text: img.alt_text,
        sort_order: img.sort_order,
      })),
      id
    )

    const { data: updated, error } = await admin
      .from('projects')
      .update({
        status: nextStatus,
        cover_image: coverImage,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) return { success: false, error: error.message }

    for (const img of images) {
      if (img.id) {
        await admin
          .from('project_images')
          .update({
            url: img.url,
            bucket: img.bucket,
            storage_path: img.storage_path,
          })
          .eq('id', img.id)
      }
    }

    revalidateProjectPaths(updated.slug)
    return { success: true, data: updated }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update status.' }
  }
}

export async function toggleProjectFeatured(
  id: string,
  featured: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { data, error } = await admin
      .from('projects')
      .update({ featured })
      .eq('id', id)
      .select('slug')
      .single()

    if (error) return { success: false, error: error.message }

    revalidateProjectPaths(data.slug)
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update featured flag.' }
  }
}

export async function updateProjectSortOrder(
  id: string,
  sortOrder: number
): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { data, error } = await admin
      .from('projects')
      .update({ sort_order: Math.max(0, Math.round(sortOrder)) })
      .eq('id', id)
      .select('slug')
      .single()

    if (error) return { success: false, error: error.message }

    revalidateProjectPaths(data.slug)
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update order.' }
  }
}
