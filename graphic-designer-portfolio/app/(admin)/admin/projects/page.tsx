import Link from 'next/link'
import { FolderPlus } from 'lucide-react'
import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { resolveAdminMediaUrl } from '@/lib/supabase/storage'
import { ProjectsManager } from '@/components/admin/projects-manager'
import type { ProjectWithCategory } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function AdminProjectsPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const { data } = await admin
    .from('projects')
    .select('*, category:categories(id,name,slug)')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  const rawProjects = (data as unknown as ProjectWithCategory[]) ?? []

  // Sign private draft cover images so thumbnails render properly in admin
  const projects = await Promise.all(
    rawProjects.map(async (p) => ({
      ...p,
      cover_image: p.cover_image
        ? await resolveAdminMediaUrl(p.cover_image)
        : null,
    }))
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Portfolio Management
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Projects
          </h1>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
        >
          <FolderPlus size={15} />
          Add New Project
        </Link>
      </div>

      <ProjectsManager projects={projects} />
    </div>
  )
}
