import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { ProfileManager } from '@/components/admin/profile-manager'

export const dynamic = 'force-dynamic'

export default async function AdminProfilePage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const [{ data: profile }, { data: skills }] = await Promise.all([
    admin.from('designer_profile').select('*').limit(1).maybeSingle(),
    admin
      .from('skills')
      .select('*')
      .order('kind', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
  ])

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Designer Identity
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Profile Settings
        </h1>
      </div>

      <ProfileManager profile={profile ?? null} skills={skills ?? []} />
    </div>
  )
}
