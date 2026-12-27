'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import type { ActionResult } from '@/lib/types'

export async function toggleMessageRead(id: string, read: boolean): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { error } = await admin
      .from('contact_messages')
      .update({ read })
      .eq('id', id)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/messages')
    revalidatePath('/admin/dashboard')
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update message.' }
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { error } = await admin.from('contact_messages').delete().eq('id', id)
    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/messages')
    revalidatePath('/admin/dashboard')
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete message.' }
  }
}
