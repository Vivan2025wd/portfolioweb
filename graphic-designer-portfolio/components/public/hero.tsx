'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Dribbble,
  Globe,
  Instagram,
  Linkedin,
  Palette,
  Twitter,
} from 'lucide-react'
import type { DesignerProfile, SocialLinks } from '@/lib/types'

export function HeroMotion({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const socialIconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  instagram: Instagram,
  dribbble: Dribbble,
  behance: Palette,
  linkedin: Linkedin,
  twitter: Twitter,
  website: Globe,
}

export function HeroSection({ profile }: { profile: DesignerProfile | null }) {
  const prefersReduced = useReducedMotion()
  const socials = (profile?.social_links ?? {}) as SocialLinks
  const activeSocials = Object.entries(socials).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0
  )

  const headline = profile?.name ?? 'Studio Designer'
  const roleTitle = profile?.title ?? 'Visual & Brand Identity Designer'

  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-16 md:pb-32 md:pt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-accent/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full bg-accent/10 blur-[120px]"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.25fr_0.95fr]">
        <div>
          <HeroMotion>
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/70 px-4 py-1.5 text-xs font-medium text-[hsl(var(--muted))]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {profile?.availability ?? 'Available for select projects'}
            </div>
          </HeroMotion>

          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight text-balance sm:text-6xl md:text-7xl">
            <motion.span
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              {headline}
            </motion.span>
            <motion.span
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 block text-[hsl(var(--muted))]"
            >
              {roleTitle}
            </motion.span>
          </h1>

          <HeroMotion delay={0.2}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[hsl(var(--muted))] text-balance">
              {profile?.hero_intro ??
                'Crafting expressive brand identities, editorial typography, and tactile packaging systems that make modern studios unforgettable.'}
            </p>
          </HeroMotion>

          <HeroMotion delay={0.28}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-[hsl(var(--accent-foreground))] shadow-sm transition hover:opacity-90"
              >
                View My Work
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-7 py-3.5 text-sm font-semibold transition hover:bg-[hsl(var(--foreground))]/5"
              >
                Hire Me
              </Link>
            </div>
          </HeroMotion>

          {activeSocials.length > 0 && (
            <HeroMotion delay={0.35}>
              <div className="mt-12 flex flex-wrap items-center gap-3">
                <span className="mr-2 text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  Follow
                </span>
                {activeSocials.map(([key, url]) => {
                  const Icon = socialIconMap[key.toLowerCase()] ?? Globe
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={key}
                      title={key}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[hsl(var(--border))] text-[hsl(var(--muted))] transition hover:border-accent hover:text-accent"
                    >
                      <Icon size={17} />
                    </a>
                  )
                })}
              </div>
            </HeroMotion>
          )}
        </div>

        <HeroMotion delay={0.18} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-[hsl(var(--border))] bg-surface shadow-2xl">
            {profile?.profile_image ? (
              <Image
                src={profile.profile_image}
                alt={profile.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--accent)/0.25),transparent_60%)] p-8 text-center">
                <span className="font-display text-6xl font-bold text-accent/60">
                  {(profile?.name ?? 'S').charAt(0)}
                </span>
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  Studio Portrait
                </p>
              </div>
            )}
          </div>

          <div className="absolute -bottom-5 left-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))]/90 px-6 py-4 shadow-xl backdrop-blur md:-left-6">
            <p className="font-display text-3xl font-bold">
              {profile?.years_experience ?? 0}+
            </p>
            <p className="text-xs font-medium text-[hsl(var(--muted))]">
              Years of experience
            </p>
          </div>
        </HeroMotion>
      </div>
    </section>
  )
}
