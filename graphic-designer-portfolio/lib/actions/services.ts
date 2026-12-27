'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { serviceSchema } from '@/lib/validations/profile'
import { sanitizePlainText } from '@/lib/utils/sanitize'
import type { ActionResult, Service } from '@/lib/types'

function revalidateServicePaths() {
  revalidatePath('/')
  revalidatePath('/services')
  revalidatePath('/admin/services')
}

export async function createService(input: {
  title: string
  description?: string | null
  icon?: string | null
  starting_price?: number | string | null
  sort_order?: number
}): Promise<ActionResult<Service>> {
  try {
    await requireAdminAction()
    const parsed = serviceSchema.safeParse(input)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid service data.' }
    }

    const price =
      parsed.data.starting_price === '' || parsed.data.starting_price === null || parsed.data.starting_price === undefined
        ? null
        : Number(parsed.data.starting_price)

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('services')
      .insert({
        title: sanitizePlainText(parsed.data.title),
        description: parsed.data.description ? sanitizePlainText(parsed.data.description) : null,
        icon: parsed.data.icon ? sanitizePlainText(parsed.data.icon) : 'Palette',
        starting_price: price,
        sort_order: parsed.data.sort_order,
      })
      .select()
      .single()

    if (error) return { success: false, error: error.message }

    revalidateServicePaths()
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create service.' }
  }
}

export async function updateService(
  id: string,
  input: {
    title: string
    description?: string | null
    icon?: string | null
    starting_price?: number | string | null
    sort_order?: number
  }
): Promise<ActionResult<Service>> {
  try {
    await requireAdminAction()
    const parsed = serviceSchema.safeParse(input)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid service data.' }
    }

    const price =
      parsed.data.starting_price === '' || parsed.data.starting_price === null || parsed.data.starting_price === undefined
        ? null
        : Number(parsed.data.starting_price)

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('services')
      .update({
        title: sanitizePlainText(parsed.data.title),
        description: parsed.data.description ? sanitizePlainText(parsed.data.description) : null,
        icon: parsed.data.icon ? sanitizePlainText(parsed.data.icon) : 'Palette',
        starting_price: price,
        sort_order: parsed.data.sort_order,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) return { success: false, error: error.message }

    revalidateServicePaths()
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update service.' }
  }
}

export async function deleteService(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { error } = await admin.from('services').delete().eq('id', id)
    if (error) return { success: false, error: error.message }

    revalidateServicePaths()
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete service.' }
  }
}
