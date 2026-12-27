'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit, hashIdentifier } from '@/lib/utils/rate-limit'
import type { ActionResult } from '@/lib/types'

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

const resetRequestSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
})

const updatePasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

async function getRequestClientKey(): Promise<string> {
  const hdrs = await headers()
  const forwarded = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim()
  const realIp = hdrs.get('x-real-ip')?.trim()
  return hashIdentifier(forwarded || realIp || 'unknown')
}

export async function loginAdmin(
  values: z.infer<typeof loginSchema>
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid credentials.' }
  }

  const clientKey = await getRequestClientKey()
  const rl = checkRateLimit(`admin-login:${clientKey}`, 10, 15 * 60 * 1000)
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Too many login attempts. Please wait a few minutes before trying again.',
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error || !data.user) {
    return { success: false, error: 'Invalid email or password.' }
  }

  // Verify single-owner authorization against ADMIN_USER_ID and admin_users table
  const configuredAdminId = process.env.ADMIN_USER_ID?.trim()
  const matchesEnv =
    !configuredAdminId ||
    configuredAdminId === '00000000-0000-0000-0000-000000000000' ||
    data.user.id === configuredAdminId

  const adminClient = createAdminClient()
  const { data: adminRow } = await adminClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (!matchesEnv || !adminRow) {
    await supabase.auth.signOut()
    return {
      success: false,
      error: 'This account is not authorized to access the studio dashboard.',
    }
  }

  return { success: true, data: { redirectTo: '/admin/dashboard' } }
}

export async function logoutAdmin(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/admin/login')
}

export async function requestPasswordReset(
  values: z.infer<typeof resetRequestSchema>
): Promise<ActionResult> {
  const parsed = resetRequestSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid email.' }
  }

  const clientKey = await getRequestClientKey()
  const rl = checkRateLimit(`admin-reset:${clientKey}`, 5, 15 * 60 * 1000)
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Too many reset requests. Please try again later.',
    }
  }

  const hdrs = await headers()
  const origin =
    hdrs.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  const supabase = await createClient()
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/admin/reset-password`,
  })

  // Always return neutral success message to avoid account enumeration
  return { success: true }
}

export async function updateAdminPassword(
  values: z.infer<typeof updatePasswordSchema>
): Promise<ActionResult> {
  const parsed = updatePasswordSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid password.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: 'Session expired. Please request a new reset link.' }
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}
