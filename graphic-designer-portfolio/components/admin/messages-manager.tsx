'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Mail, MailOpen, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteMessage, toggleMessageRead } from '@/lib/actions/messages'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils/format'
import type { ContactMessage } from '@/lib/types'

export function MessagesManager({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const filtered =
    filter === 'unread' ? messages.filter((m) => !m.read) : messages

  const handleToggleRead = async (msg: ContactMessage) => {
    setBusyId(msg.id)
    const res = await toggleMessageRead(msg.id, !msg.read)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to update message.')
      return
    }
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusyId(deleteTarget.id)
    const res = await deleteMessage(deleteTarget.id)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to delete message.')
      return
    }
    toast.success('Message deleted.')
    setDeleteTarget(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {(['all', 'unread'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-accent text-[hsl(var(--accent-foreground))]'
                  : 'border border-[hsl(var(--border))] text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs text-[hsl(var(--muted))]">
          {filtered.length} {filtered.length === 1 ? 'message' : 'messages'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Mail}
          title={filter === 'unread' ? 'No unread messages' : 'Inbox is empty'}
          description="Contact form submissions from your portfolio will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-6 transition-colors ${
                msg.read
                  ? 'border-[hsl(var(--border))] bg-[hsl(var(--surface))]/35'
                  : 'border-accent/40 bg-accent/5'
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-lg font-bold">{msg.name}</h3>
                    {!msg.read && <Badge variant="accent">Unread</Badge>}
                    <span className="text-xs text-[hsl(var(--muted))]">
                      {formatRelativeTime(msg.created_at)}
                    </span>
                  </div>
                  <a
                    href={`mailto:${msg.email}`}
                    className="mt-1 inline-block text-xs font-medium text-accent hover:underline"
                  >
                    {msg.email}
                  </a>
                  {msg.subject && (
                    <p className="mt-3 text-sm font-semibold">{msg.subject}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => void handleToggleRead(msg)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--border))] px-3.5 py-1.5 text-xs font-semibold transition hover:border-accent hover:text-accent"
                  >
                    {msg.read ? <MailOpen size={13} /> : <Check size={13} />}
                    {msg.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => setDeleteTarget(msg)}
                    aria-label="Delete message"
                    className="rounded-full border border-[hsl(var(--border))] p-2 text-red-500 transition hover:bg-red-500/10"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[hsl(var(--muted))]">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={Boolean(deleteTarget && busyId === deleteTarget.id)}
        title="Delete Message"
        description={`Delete the inquiry from ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete Message"
      />
    </div>
  )
}
