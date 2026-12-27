import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { MessagesManager } from '@/components/admin/messages-manager'

export const dynamic = 'force-dynamic'

export default async function AdminMessagesPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const { data: messages } = await admin
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Inbox
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Contact Messages
        </h1>
      </div>

      <MessagesManager messages={messages ?? []} />
    </div>
  )
}
