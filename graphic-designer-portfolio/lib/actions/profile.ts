'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  profileSchema,
  skillSchema,
  type ProfileFormValues,
  type SkillFormValues,
} from '@/lib/validations/profile'
import { sanitizePlainText, sanitizeSafeUrl } from '@/lib/utils/sanitize'
import type { ActionResult, DesignerProfile, Skill } from '@/lib/types'

function revalidateProfilePaths() {
  revalidatePath('/')
  revalidatePath('/about')
  revalidatePath('/contact')
  revalidatePath('/admin/profile')
}

export async function updateProfile(
  values: ProfileFormValues
): Promise<ActionResult<DesignerProfile>> {
  try {
    await requireAdminAction()
    const parsed = profileSchema.safeParse(values)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid profile data.' }
    }

    const admin = createAdminClient()
    const { data: existing } = await admin
      .from('designer_profile')
      .select('id')
      .limit(1)
      .maybeSingle()

    const cleanSocials: Record<string, string> = {}
    for (const [k, v] of Object.entries(parsed.data.social_links ?? {})) {
      const safe = sanitizeSafeUrl(v)
      if (safe) cleanSocials[k] = safe
    }

    const payload = {
      name: sanitizePlainText(parsed.data.name),
      title: sanitizePlainText(parsed.data.title),
      hero_intro: parsed.data.hero_intro ? sanitizePlainText(parsed.data.hero_intro) : null,
      bio: parsed.data.bio ? sanitizePlainText(parsed.data.bio) : null,
      philosophy: parsed.data.philosophy ? sanitizePlainText(parsed.data.philosophy) : null,
      years_experience: parsed.data.years_experience ?? 0,
      availability: parsed.data.availability ? sanitizePlainText(parsed.data.availability) : null,
      profile_image: parsed.data.profile_image || null,
      resume_url: parsed.data.resume_url || null,
      email: parsed.data.email ? parsed.data.email.trim() : null,
      phone: parsed.data.phone ? sanitizePlainText(parsed.data.phone) : null,
      whatsapp: parsed.data.whatsapp ? sanitizePlainText(parsed.data.whatsapp) : null,
      social_links: cleanSocials,
    }

    const query = existing
      ? admin.from('designer_profile').update(payload).eq('id', existing.id)
      : admin.from('designer_profile').insert(payload)

    const { data, error } = await query.select().single()
    if (error) return { success: false, error: error.message }

    revalidateProfilePaths()
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update profile.' }
  }
}

export async function addSkillOrTool(input: SkillFormValues): Promise<ActionResult<Skill>> {
  try {
    await requireAdminAction()
    const parsed = skillSchema.safeParse(input)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('skills')
      .insert({
        name: sanitizePlainText(parsed.data.name),
        kind: parsed.data.kind,
        sort_order: parsed.data.sort_order ?? 0,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'This item already exists.' }
      }
      return { success: false, error: error.message }
    }

    revalidateProfilePaths()
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to add item.' }
  }
}

export async function deleteSkillOrTool(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction()
    const admin = createAdminClient()
    const { error } = await admin.from('skills').delete().eq('id', id)
    if (error) return { success: false, error: error.message }

    revalidateProfilePaths()
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete item.' }
  }
}
