'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { categorySchema } from '@/lib/validations/profile'
import { sanitizePlainText } from '@/lib/utils/sanitize'
import type { ActionResult, Category } from '@/lib/types'

function revalidateCategoryPaths() {
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath('/admin/categories')
  revalidatePath('/admin/projects')
}

export async function createCategory(input: {
  name: string
  slug: string
  sort_order?: number
}): Promise<ActionResult<Category>> {
  try {
    await requireAdminAction()
    const parsed = categorySchema.safeParse(input)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid category data.' }
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('categories')
      .insert({
        name: sanitizePlainText(parsed.data.name),
        slug: parsed.data.slug,
        sort_order: parsed.data.sort_order,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'A category with this name or slug already exists.' }
      }
      return { success: false, error: error.message }
    }

    revalidateCategoryPaths()
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create category.' }
  }
}

export async function updateCategory(
  id: string,
  input: { name: string; slug: string; sort_order?: number }
): Promise<ActionResult<Category>> {
  try {
    await requireAdminAction()
    const parsed = categorySchema.safeParse(input)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid category data.' }
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('categories')
      .update({
        name: sanitizePlainText(parsed.data.name),
        slug: parsed.data.slug,
        sort_order: parsed.data.sort_order,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'A category with this name or slug already exists.' }
      }
      return { success: false, error: error.message }
    }

    revalidateCategoryPaths()
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update category.' }
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { error } = await admin.from('categories').delete().eq('id', id)
    if (error) return { success: false, error: error.message }

    revalidateCategoryPaths()
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete category.' }
  }
}
