import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { resolveAdminMediaUrl } from '@/lib/supabase/storage'
import { ProjectForm } from '@/components/admin/project-form'
import type { ProjectImage, ProjectWithCategory, ProjectWithDetails } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireAdminPage()
  const { id } = await params
  const admin = createAdminClient()

  const [{ data: project }, { data: images }, { data: categories }, { data: toolSkills }] =
    await Promise.all([
      admin
        .from('projects')
        .select('*, category:categories(id,name,slug)')
        .eq('id', id)
        .maybeSingle(),
      admin
        .from('project_images')
        .select('*')
        .eq('project_id', id)
        .order('sort_order', { ascending: true }),
      admin.from('categories').select('*').order('sort_order', { ascending: true }),
      admin.from('skills').select('name').eq('kind', 'tool').order('sort_order', { ascending: true }),
    ])

  if (!project) {
    notFound()
  }

  const resolvedCover = project.cover_image
    ? await resolveAdminMediaUrl(project.cover_image)
    : null

  const resolvedImages: ProjectImage[] = await Promise.all(
    ((images as ProjectImage[]) ?? []).map(async (img) => ({
      ...img,
      url: await resolveAdminMediaUrl(img.url, img.bucket, img.storage_path),
    }))
  )

  const detailedProject: ProjectWithDetails = {
    ...(project as unknown as ProjectWithCategory),
    cover_image: resolvedCover,
    images: resolvedImages,
  }

  const suggestedTools = (toolSkills ?? []).map((t) => t.name)

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))] hover:text-accent"
        >
          <ArrowLeft size={14} />
          Back to Projects
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
          Edit Project
        </h1>
      </div>

      <ProjectForm
        categories={categories ?? []}
        initialProject={detailedProject}
        suggestedTools={suggestedTools.length > 0 ? suggestedTools : undefined}
      />
    </div>
  )
}
