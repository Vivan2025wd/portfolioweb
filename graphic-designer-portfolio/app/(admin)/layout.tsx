import { getVerifiedAdmin } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { AdminSidebar } from '@/components/admin/sidebar'

export const dynamic = 'force-dynamic'

export default async function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const adminUser = await getVerifiedAdmin()

  if (!adminUser) {
    return <>{children}</>
  }

  const admin = createAdminClient()
  const { count: unreadCount } = await admin
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('read', false)

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar
        unreadMessages={unreadCount ?? 0}
        adminEmail={adminUser.email}
      />
      <main className="flex-1 bg-[hsl(var(--background))] px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  )
}
