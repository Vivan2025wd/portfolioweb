import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Download, Sparkles, Wrench } from 'lucide-react'
import { Reveal } from '@/components/shared/motion'
import { getPublicProfile, getPublicSkills } from '@/lib/queries/public'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile()
  return {
    title: 'About',
    description:
      profile?.bio?.slice(0, 155) ||
      'Biography, design philosophy, skills, and studio tools.',
  }
}

export default async function AboutPage() {
  const [profile, allSkills] = await Promise.all([
    getPublicProfile(),
    getPublicSkills(),
  ])

  const skills = allSkills.filter((s) => s.kind === 'skill')
  const tools = allSkills.filter((s) => s.kind === 'tool')

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          About the Designer
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl font-bold leading-[1.06] tracking-tight md:text-6xl">
          {profile?.name ?? 'Studio Designer'} —{' '}
          <span className="text-[hsl(var(--muted))]">
            {profile?.title ?? 'Visual & Brand Designer'}
          </span>
        </h1>
      </Reveal>

      <div className="mt-14 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-[hsl(var(--border))] bg-surface">
            {profile?.profile_image ? (
              <Image
                src={profile.profile_image}
                alt={profile.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_center,hsl(var(--accent)/0.2),transparent_65%)]">
                <span className="font-display text-7xl font-bold text-accent/50">
                  {(profile?.name ?? 'S').charAt(0)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-5">
              <p className="font-display text-3xl font-bold">
                {profile?.years_experience ?? 0}+
              </p>
              <p className="mt-1 text-xs text-[hsl(var(--muted))]">Years of Experience</p>
            </div>
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-5">
              <p className="text-sm font-semibold text-emerald-500">Status</p>
              <p className="mt-1 text-xs text-[hsl(var(--muted))]">
                {profile?.availability ?? 'Available for select projects'}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="space-y-12">
          <Reveal delay={0.1}>
            <h2 className="font-display text-2xl font-bold">Biography</h2>
            <div className="mt-4 space-y-4 whitespace-pre-line text-base leading-relaxed text-[hsl(var(--muted))]">
              {profile?.bio ||
                'Independent graphic designer focused on brand identity systems, editorial typography, packaging, and visual storytelling.'}
            </div>
          </Reveal>

          {profile?.philosophy && (
            <Reveal delay={0.15}>
              <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Design Philosophy
                </p>
                <p className="mt-3 font-display text-xl leading-relaxed text-[hsl(var(--foreground))]">
                  &ldquo;{profile.philosophy}&rdquo;
                </p>
              </div>
            </Reveal>
          )}

          <Reveal delay={0.2}>
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  <Sparkles size={14} />
                  Skills &amp; Expertise
                </div>
                {skills.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <li
                        key={skill.id}
                        className="rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/60 px-3.5 py-1.5 text-xs font-medium"
                      >
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-[hsl(var(--muted))]">
                    Add skills from the Profile Settings dashboard.
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  <Wrench size={14} />
                  Software &amp; Tools
                </div>
                {tools.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {tools.map((tool) => (
                      <li
                        key={tool.id}
                        className="rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/60 px-3.5 py-1.5 text-xs font-medium"
                      >
                        {tool.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-[hsl(var(--muted))]">
                    Add design tools from the Profile Settings dashboard.
                  </p>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="flex flex-wrap items-center gap-4 border-t border-[hsl(var(--border))] pt-8">
              {profile?.resume_url && (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
                >
                  <Download size={16} />
                  Download CV / Résumé
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-6 py-3 text-sm font-semibold transition hover:border-accent hover:text-accent"
              >
                Start a Project
                <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
