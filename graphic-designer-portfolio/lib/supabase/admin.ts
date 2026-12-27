import 'server-only'

import { createClient } from '@supabase/supabase-js'

/**
 * Service‑role client. NEVER import this from a Client Component.
 * Used only in Server Actions / Route Handlers for operations that
 * must bypass RLS (contact inserts, admin verification, image promotion).
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}