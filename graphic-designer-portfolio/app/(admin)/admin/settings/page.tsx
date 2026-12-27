import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { SettingsManager } from '@/components/admin/settings-manager'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const { data: settings } = await admin
    .from('website_settings')
    .select('*')
    .limit(1)
    .maybeSingle()

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Global Configuration
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Website Settings
        </h1>
      </div>

      <SettingsManager settings={settings ?? null} />
    </div>
  )
}
