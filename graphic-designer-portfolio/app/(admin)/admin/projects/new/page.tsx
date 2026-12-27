import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { ProjectForm } from '@/components/admin/project-form'

export const dynamic = 'force-dynamic'

export default async function NewProjectPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const [{ data: categories }, { data: toolSkills }] = await Promise.all([
    admin.from('categories').select('*').order('sort_order', { ascending: true }),
    admin.from('skills').select('name').eq('kind', 'tool').order('sort_order', { ascending: true }),
  ])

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
          Add New Project
        </h1>
      </div>

      <ProjectForm
        categories={categories ?? []}
        suggestedTools={suggestedTools.length > 0 ? suggestedTools : undefined}
      />
    </div>
  )
}
