import type { Metadata } from 'next'
import { ProjectGrid } from '@/components/public/project-grid'
import { Reveal } from '@/components/shared/motion'
import {
  getAllPublishedProjects,
  getPublicCategories,
} from '@/lib/queries/public'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore curated graphic design, brand identity, packaging, typography, and editorial case studies.',
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const [projects, categories] = await Promise.all([
    getAllPublishedProjects(),
    getPublicCategories(),
  ])

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Portfolio Archive
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Selected Works &amp; Case Studies
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[hsl(var(--muted))]">
          A curated collection of identity systems, packaging, posters, and visual direction projects.
        </p>
      </Reveal>

      <div className="mt-14">
        <ProjectGrid
          projects={projects}
          categories={categories}
          initialCategory={params.category ?? 'all'}
        />
      </div>
    </div>
  )
}
