'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { settingsSchema, type SettingsFormValues } from '@/lib/validations/settings'
import { sanitizePlainText, sanitizeSafeUrl } from '@/lib/utils/sanitize'
import type { ActionResult, WebsiteSettings } from '@/lib/types'

export async function updateWebsiteSettings(
  values: SettingsFormValues
): Promise<ActionResult<WebsiteSettings>> {
  try {
    await requireAdminAction()
    const parsed = settingsSchema.safeParse(values)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid settings.' }
    }

    const admin = createAdminClient()
    const { data: existing } = await admin
      .from('website_settings')
      .select('id')
      .limit(1)
      .maybeSingle()

    const payload = {
      logo_url: sanitizeSafeUrl(parsed.data.logo_url) ?? (parsed.data.logo_url || null),
      favicon_url: sanitizeSafeUrl(parsed.data.favicon_url) ?? (parsed.data.favicon_url || null),
      accent_color: parsed.data.accent_color,
      footer_text: parsed.data.footer_text ? sanitizePlainText(parsed.data.footer_text) : null,
      meta_title: parsed.data.meta_title ? sanitizePlainText(parsed.data.meta_title) : null,
      meta_description: parsed.data.meta_description
        ? sanitizePlainText(parsed.data.meta_description)
        : null,
    }

    const query = existing
      ? admin.from('website_settings').update(payload).eq('id', existing.id)
      : admin.from('website_settings').insert(payload)

    const { data, error } = await query.select().single()
    if (error) return { success: false, error: error.message }

    revalidatePath('/', 'layout')
    revalidatePath('/admin/settings')
    return { success: true, data }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to save website settings.',
    }
  }
}
