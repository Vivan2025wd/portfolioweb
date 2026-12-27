import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { HeroSection } from '@/components/public/hero'
import { ProjectCard } from '@/components/public/project-card'
import { ServiceCard } from '@/components/public/service-card'
import { Reveal } from '@/components/shared/motion'
import {
  getAllPublishedProjects,
  getFeaturedProjects,
  getPublicProfile,
  getPublicServices,
} from '@/lib/queries/public'

export const revalidate = 60

export default async function HomePage() {
  const [profile, featured, services] = await Promise.all([
    getPublicProfile(),
    getFeaturedProjects(4),
    getPublicServices(),
  ])

  // Fallback to recent published projects if none are marked featured yet
  const showcaseProjects =
    featured.length > 0 ? featured : (await getAllPublishedProjects()).slice(0, 4)

  return (
    <>
      <HeroSection profile={profile} />

      {/* ── SELECTED / FEATURED WORK (Bento Editorial Grid) ─────────────── */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  Selected Work
                </p>
                <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
                  Featured Projects
                </h2>
              </div>
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--muted))] transition hover:text-accent"
              >
                Explore full archive
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </Reveal>

          {showcaseProjects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {showcaseProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  bentoSpan={showcaseProjects.length >= 3}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[hsl(var(--border))] p-12 text-center text-[hsl(var(--muted))]">
              Published projects will appear here once added from the dashboard.
            </div>
          )}
        </div>
      </section>

      {/* ── EDITORIAL PHILOSOPHY / ABOUT TEASER ──────────────────────────── */}
      <section className="border-y border-[hsl(var(--border))] bg-[hsl(var(--surface))]/35 px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Design Philosophy
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Form, grid, and visual restraint with lasting character.
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="text-lg leading-relaxed text-[hsl(var(--muted))]">
              {profile?.philosophy ||
                profile?.bio ||
                'Every engagement pairs strategic rigor with bespoke visual craft across identity systems, packaging, and editorial print.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-6 py-3 text-sm font-semibold transition hover:border-accent hover:text-accent"
              >
                About the Designer
                <ArrowUpRight size={16} />
              </Link>
              {profile?.resume_url && (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[hsl(var(--muted))] transition hover:text-[hsl(var(--foreground))]"
                >
                  Download Résumé
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── SERVICES PREVIEW ─────────────────────────────────────────────── */}
      {services.length > 0 && (
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                    Capabilities
                  </p>
                  <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
                    Design Services
                  </h2>
                </div>
                <Link
                  href="/services"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--muted))] transition hover:text-accent"
                >
                  View all services
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 3).map((service, idx) => (
                <Reveal key={service.id} delay={idx * 0.08}>
                  <ServiceCard service={service} index={idx} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA BAND ─────────────────────────────────────────────────────── */}
      <section className="px-6 pb-24">
        <Reveal>
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-[hsl(var(--border))] bg-[radial-gradient(circle_at_top_right,hsl(var(--accent)/0.22),transparent_55%)] bg-[hsl(var(--surface))]/70 px-8 py-16 md:px-16 md:py-20">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  Start a Collaboration
                </p>
                <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-5xl">
                  Have a brand, product, or publication ready to stand out?
                </h2>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-8 py-4 text-sm font-semibold text-[hsl(var(--accent-foreground))] shadow-lg transition hover:opacity-90"
              >
                Hire Me
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
