import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Layers,
  User,
} from 'lucide-react'
import { ProjectGallery } from '@/components/public/gallery'
import { ProjectCard } from '@/components/public/project-card'
import { Reveal } from '@/components/shared/motion'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils/format'
import {
  getAllPublishedProjects,
  getPublicProfile,
  getPublishedProjectBySlug,
} from '@/lib/queries/public'

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = await getPublishedProjectBySlug(slug)

  if (!project) {
    return { title: 'Project Not Found' }
  }

  const title = project.seo_title || project.title
  const description =
    project.seo_description ||
    project.short_desc ||
    project.description?.slice(0, 160) ||
    `${project.title} — graphic design case study.`

  const canonical = `/projects/${project.slug}`

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonical,
      images: project.cover_image ? [{ url: project.cover_image, alt: project.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: project.cover_image ? [project.cover_image] : undefined,
    },
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [project, allPublished, profile] = await Promise.all([
    getPublishedProjectBySlug(slug),
    getAllPublishedProjects(),
    getPublicProfile(),
  ])

  if (!project) {
    notFound()
  }

  const currentIdx = allPublished.findIndex((p) => p.id === project.id)
  const prevProject = currentIdx > 0 ? allPublished[currentIdx - 1] : null
  const nextProject =
    currentIdx >= 0 && currentIdx < allPublished.length - 1
      ? allPublished[currentIdx + 1]
      : null

  const related = allPublished
    .filter((p) => p.id !== project.id)
    .sort((a, b) => {
      const aMatch = a.category_id === project.category_id ? 0 : 1
      const bMatch = b.category_id === project.category_id ? 0 : 1
      return aMatch - bMatch
    })
    .slice(0, 3)

  const galleryItems = project.images.map((img) => ({
    id: img.id,
    url: img.url,
    alt_text: img.alt_text,
  }))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.short_desc || project.description || undefined,
    image: project.cover_image || undefined,
    datePublished: project.completed_at || project.created_at,
    creator: {
      '@type': 'Person',
      name: profile?.name || 'Studio Designer',
    },
    genre: project.category?.name || undefined,
  }

  return (
    <article className="mx-auto max-w-7xl px-6 py-14 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Reveal>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[hsl(var(--muted))] transition hover:text-accent"
        >
          <ArrowLeft size={14} />
          Back to Projects
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {project.category && (
            <Link href={`/projects?category=${project.category.slug}`}>
              <Badge variant="accent">{project.category.name}</Badge>
            </Link>
          )}
          {project.featured && <Badge>Featured Case Study</Badge>}
        </div>

        <h1 className="mt-5 max-w-5xl font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl md:text-6xl">
          {project.title}
        </h1>

        {project.short_desc && (
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[hsl(var(--muted))]">
            {project.short_desc}
          </p>
        )}
      </Reveal>

      {/* ── PROJECT METADATA BAR ─────────────────────────────────────────── */}
      <Reveal delay={0.1}>
        <div className="mt-10 grid gap-6 rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <User size={16} className="mt-0.5 text-accent" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--muted))]">
                Client
              </p>
              <p className="mt-1 text-sm font-medium">
                {project.client_name || 'Independent / Studio'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Layers size={16} className="mt-0.5 text-accent" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--muted))]">
                Category
              </p>
              <p className="mt-1 text-sm font-medium">
                {project.category?.name || 'Graphic Design'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar size={16} className="mt-0.5 text-accent" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--muted))]">
                Completed
              </p>
              <p className="mt-1 text-sm font-medium">
                {project.completed_at ? formatDate(project.completed_at, 'MMMM yyyy') : 'Ongoing'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-start lg:justify-end">
            {project.external_url ? (
              <a
                href={project.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
              >
                Live Project
                <ArrowUpRight size={14} />
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-5 py-2.5 text-xs font-semibold transition hover:border-accent hover:text-accent"
              >
                Inquire Similar Work
                <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </Reveal>

      {/* ── COVER IMAGE ──────────────────────────────────────────────────── */}
      {project.cover_image && (
        <Reveal delay={0.15}>
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[2rem] border border-[hsl(var(--border))] bg-surface">
            <Image
              src={project.cover_image}
              alt={project.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
          </div>
        </Reveal>
      )}

      {/* ── CASE STUDY NARRATIVE ─────────────────────────────────────────── */}
      <div className="mt-16 grid gap-12 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-12">
          {project.description && (
            <Reveal>
              <section>
                <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                  Project Overview
                </h2>
                <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-[hsl(var(--muted))]">
                  {project.description}
                </div>
              </section>
            </Reveal>
          )}

          {project.objectives && (
            <Reveal>
              <section>
                <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                  Design Objectives
                </h2>
                <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-[hsl(var(--muted))]">
                  {project.objectives}
                </div>
              </section>
            </Reveal>
          )}

          {project.creative_process && (
            <Reveal>
              <section>
                <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                  Creative Process
                </h2>
                <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-[hsl(var(--muted))]">
                  {project.creative_process}
                </div>
              </section>
            </Reveal>
          )}
        </div>

        <aside className="space-y-8">
          {project.tools && project.tools.length > 0 && (
            <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Tools &amp; Craft
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3.5 py-1.5 text-xs font-medium"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Interested in a collaboration?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--muted))]">
              Commission a bespoke identity, packaging suite, or editorial direction tailored to your brand.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
            >
              Hire Me
              <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
      </div>

      {/* ── FULLSCREEN IMAGE GALLERY ─────────────────────────────────────── */}
      {galleryItems.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              Visual Documentation
            </h2>
            <span className="text-xs text-[hsl(var(--muted))]">
              Click any image for fullscreen view
            </span>
          </div>
          <ProjectGallery images={galleryItems} projectTitle={project.title} />
        </section>
      )}

      {/* ── PREVIOUS / NEXT NAVIGATION ───────────────────────────────────── */}
      {(prevProject || nextProject) && (
        <nav
          aria-label="Previous and next projects"
          className="mt-20 grid gap-4 border-y border-[hsl(var(--border))] py-10 sm:grid-cols-2"
        >
          {prevProject ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="group flex flex-col rounded-2xl border border-[hsl(var(--border))] p-6 transition hover:border-accent/40"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[hsl(var(--muted))]">
                <ArrowLeft size={13} />
                Previous Project
              </span>
              <span className="mt-2 font-display text-xl font-bold transition group-hover:text-accent">
                {prevProject.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group flex flex-col items-start rounded-2xl border border-[hsl(var(--border))] p-6 text-left transition hover:border-accent/40 sm:items-end sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[hsl(var(--muted))]">
                Next Project
                <ArrowRight size={13} />
              </span>
              <span className="mt-2 font-display text-xl font-bold transition group-hover:text-accent">
                {nextProject.title}
              </span>
            </Link>
          )}
        </nav>
      )}

      {/* ── RELATED PROJECTS ─────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="mt-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                More from the Archive
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
                Related Projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="text-sm font-medium text-[hsl(var(--muted))] transition hover:text-accent"
            >
              View all →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((item, idx) => (
              <ProjectCard key={item.id} project={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
