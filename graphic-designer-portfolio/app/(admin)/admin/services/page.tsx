import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { ServicesManager } from '@/components/admin/services-manager'

export const dynamic = 'force-dynamic'

export default async function AdminServicesPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const { data: services } = await admin
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Offerings
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Design Services
        </h1>
      </div>

      <ServicesManager services={services ?? []} />
    </div>
  )
}
