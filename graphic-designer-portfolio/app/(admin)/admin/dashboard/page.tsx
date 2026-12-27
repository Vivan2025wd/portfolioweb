import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  FileEdit,
  FolderKanban,
  FolderPlus,
  Mail,
  Settings,
  Star,
  User,
} from 'lucide-react'
import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { StatCard } from '@/components/admin/stat-card'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils/format'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const [{ data: projects }, { data: messages }] = await Promise.all([
    admin
      .from('projects')
      .select('id, title, slug, status, featured, updated_at, category:categories(name)')
      .order('updated_at', { ascending: false }),
    admin
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false }),
  ])

  const allProjects = projects ?? []
  const allMessages = messages ?? []

  const totalProjects = allProjects.length
  const publishedProjects = allProjects.filter((p) => p.status === 'published').length
  const draftProjects = allProjects.filter((p) => p.status === 'draft').length
  const featuredProjects = allProjects.filter((p) => p.featured).length
  const totalInquiries = allMessages.length
  const unreadInquiries = allMessages.filter((m) => !m.read).length

  const recentProjects = allProjects.slice(0, 5)
  const recentMessages = allMessages.slice(0, 5)

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Studio Overview
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl">
            Portfolio Control Center
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
          >
            <FolderPlus size={15} />
            New Project
          </Link>
          <Link
            href="/admin/profile"
            className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-4 py-2.5 text-xs font-semibold transition hover:bg-[hsl(var(--foreground))]/5"
          >
            <User size={15} />
            Edit Profile
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-4 py-2.5 text-xs font-semibold transition hover:bg-[hsl(var(--foreground))]/5"
          >
            <Settings size={15} />
            Site Settings
          </Link>
        </div>
      </div>

      {/* ── STATS GRID ───────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Projects" value={totalProjects} icon={FolderKanban} />
        <StatCard label="Published" value={publishedProjects} icon={CheckCircle2} />
        <StatCard label="Drafts" value={draftProjects} icon={FileEdit} />
        <StatCard label="Featured" value={featuredProjects} icon={Star} />
        <StatCard
          label="Inquiries"
          value={totalInquiries}
          icon={Mail}
          accent={unreadInquiries > 0}
          hint={unreadInquiries > 0 ? `${unreadInquiries} unread` : 'All caught up'}
        />
      </div>

      {/* ── RECENT PROJECTS & RECENT MESSAGES ────────────────────────────── */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recently Updated Projects</h2>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Manage all
              <ArrowRight size={13} />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <p className="py-8 text-center text-sm text-[hsl(var(--muted))]">
              No projects yet. Create your first case study to get started.
            </p>
          ) : (
            <ul className="divide-y divide-[hsl(var(--border))]">
              {recentProjects.map((proj) => {
                const cat = proj.category as { name?: string } | null
                return (
                  <li key={proj.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/projects/${proj.id}/edit`}
                        className="block truncate text-sm font-semibold hover:text-accent"
                      >
                        {proj.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-[hsl(var(--muted))]">
                        {cat?.name ?? 'Uncategorized'} · Updated{' '}
                        {formatRelativeTime(proj.updated_at)}
                      </p>
                    </div>
                    <Badge variant={proj.status === 'published' ? 'success' : 'warning'}>
                      {proj.status}
                    </Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent Messages</h2>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Open inbox
              <ArrowRight size={13} />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="py-8 text-center text-sm text-[hsl(var(--muted))]">
              No inquiries received yet.
            </p>
          ) : (
            <ul className="divide-y divide-[hsl(var(--border))]">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">{msg.name}</span>
                      {!msg.read && <Badge variant="accent">New</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[hsl(var(--muted))]">
                      {msg.subject || msg.message}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[hsl(var(--muted))]">
                    {formatRelativeTime(msg.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
