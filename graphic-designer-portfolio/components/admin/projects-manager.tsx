'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  ExternalLink,
  FolderKanban,
  Globe,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  deleteProject,
  duplicateProject,
  toggleProjectFeatured,
  toggleProjectStatus,
  updateProjectSortOrder,
} from '@/lib/actions/projects'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { formatDate } from '@/lib/utils/format'
import type { ProjectWithCategory } from '@/lib/types'

export function ProjectsManager({
  projects: initialProjects,
}: {
  projects: ProjectWithCategory[]
}) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ProjectWithCategory | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initialProjects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        (p.client_name ?? '').toLowerCase().includes(q) ||
        (p.category?.name ?? '').toLowerCase().includes(q)
      )
    })
  }, [initialProjects, search, statusFilter])

  const handleToggleStatus = async (project: ProjectWithCategory) => {
    setBusyId(project.id)
    const next = project.status === 'published' ? 'draft' : 'published'
    const res = await toggleProjectStatus(project.id, next)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to update status.')
      return
    }
    toast.success(next === 'published' ? 'Project published.' : 'Project moved to drafts.')
    router.refresh()
  }

  const handleToggleFeatured = async (project: ProjectWithCategory) => {
    setBusyId(project.id)
    const res = await toggleProjectFeatured(project.id, !project.featured)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to update featured flag.')
      return
    }
    toast.success(!project.featured ? 'Marked as featured.' : 'Removed from featured.')
    router.refresh()
  }

  const handleDuplicate = async (project: ProjectWithCategory) => {
    setBusyId(project.id)
    const res = await duplicateProject(project.id)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to duplicate project.')
      return
    }
    toast.success('Project duplicated as draft.')
    router.refresh()
  }

  const handleOrderStep = async (project: ProjectWithCategory, delta: number) => {
    const nextOrder = Math.max(0, project.sort_order + delta)
    setBusyId(project.id)
    const res = await updateProjectSortOrder(project.id, nextOrder)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to reorder project.')
      return
    }
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusyId(deleteTarget.id)
    const res = await deleteProject(deleteTarget.id)
    setBusyId(null)
    if (!res.success) {
      toast.error(res.error || 'Failed to delete project.')
      return
    }
    toast.success('Project deleted.')
    setDeleteTarget(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted))]"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects..."
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-accent text-[hsl(var(--accent-foreground))]'
                  : 'border border-[hsl(var(--border))] text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Create a new project or adjust your search and status filters."
          action={
            <Link
              href="/admin/projects/new"
              className="inline-flex rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-[hsl(var(--accent-foreground))]"
            >
              Create Project
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--surface))]/80 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  <th className="px-4 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Featured</th>
                  <th className="px-4 py-3.5">Order</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-[hsl(var(--foreground))]/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))]">
                          {project.cover_image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={project.cover_image}
                              alt={project.title}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/projects/${project.id}/edit`}
                            className="block truncate font-semibold hover:text-accent"
                          >
                            {project.title}
                          </Link>
                          <p className="text-xs text-[hsl(var(--muted))]">
                            {project.client_name || 'Studio'} ·{' '}
                            {formatDate(project.completed_at) || 'No date'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-[hsl(var(--muted))]">
                      {project.category?.name ?? '—'}
                    </td>

                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={busyId === project.id}
                        onClick={() => void handleToggleStatus(project)}
                        title="Click to toggle publish status"
                      >
                        <Badge variant={project.status === 'published' ? 'success' : 'warning'}>
                          {project.status}
                        </Badge>
                      </button>
                    </td>

                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={busyId === project.id}
                        onClick={() => void handleToggleFeatured(project)}
                        aria-label="Toggle featured"
                        className={`rounded-full p-1.5 transition ${
                          project.featured
                            ? 'text-accent bg-accent/15'
                            : 'text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5'
                        }`}
                      >
                        <Star size={15} className={project.featured ? 'fill-current' : ''} />
                      </button>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-[hsl(var(--border))] px-1.5 py-1">
                        <button
                          type="button"
                          disabled={busyId === project.id || project.sort_order <= 0}
                          onClick={() => void handleOrderStep(project, -1)}
                          aria-label="Move higher in order"
                          className="p-0.5 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] disabled:opacity-30"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <span className="min-w-[1.5rem] text-center text-xs font-medium">
                          {project.sort_order}
                        </span>
                        <button
                          type="button"
                          disabled={busyId === project.id}
                          onClick={() => void handleOrderStep(project, 1)}
                          aria-label="Move lower in order"
                          className="p-0.5 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {project.status === 'published' && (
                          <Link
                            href={`/projects/${project.slug}`}
                            target="_blank"
                            title="View live page"
                            className="rounded-lg p-1.5 text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
                          >
                            <ExternalLink size={15} />
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={busyId === project.id}
                          onClick={() => void handleToggleStatus(project)}
                          title={
                            project.status === 'published' ? 'Unpublish to draft' : 'Publish live'
                          }
                          className="rounded-lg p-1.5 text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-accent"
                        >
                          <Globe size={15} />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === project.id}
                          onClick={() => void handleDuplicate(project)}
                          title="Duplicate project"
                          className="rounded-lg p-1.5 text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
                        >
                          <Copy size={15} />
                        </button>
                        <Link
                          href={`/admin/projects/${project.id}/edit`}
                          title="Edit project"
                          className="rounded-lg p-1.5 text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
                        >
                          <Edit3 size={15} />
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === project.id}
                          onClick={() => setDeleteTarget(project)}
                          title="Delete project"
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={Boolean(deleteTarget && busyId === deleteTarget.id)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"? Unused project images will also be cleaned up from storage.`}
        confirmLabel="Delete Project"
      />
    </div>
  )
}
