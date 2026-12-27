import 'server-only'

import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

function matchesConfiguredAdminId(userId: string): boolean {
  const configured = process.env.ADMIN_USER_ID?.trim()
  if (!configured || configured === '00000000-0000-0000-0000-000000000000') {
    return true
  }
  return userId === configured
}

/**
 * Checks whether the current request session belongs to the single authorized
 * administrator. Uses both `ADMIN_USER_ID` env verification and the
 * `public.admin_users` table via service role.
 */
export async function getVerifiedAdmin(): Promise<User | null> {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) return null
  if (!matchesConfiguredAdminId(user.id)) return null

  const adminClient = createAdminClient()
  const { data: adminRow, error: adminErr } = await adminClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminErr || !adminRow) return null
  return user
}

/**
 * Use inside Server Components (pages/layouts) to enforce admin access.
 */
export async function requireAdminPage(): Promise<User> {
  const user = await getVerifiedAdmin()
  if (!user) {
    redirect('/admin/login')
  }
  return user
}

/**
 * Use inside Server Actions and Route Handlers to enforce admin access.
 */
export async function requireAdminAction(): Promise<User> {
  const user = await getVerifiedAdmin()
  if (!user) {
    throw new Error('Unauthorized: administrator session required.')
  }
  return user
}
