'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Star } from 'lucide-react'
import { formatDate } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'
import type { ProjectWithCategory } from '@/lib/types'

interface ProjectCardProps {
  project: ProjectWithCategory
  index?: number
  bentoSpan?: boolean
}

export function ProjectCard({ project, index = 0, bentoSpan = false }: ProjectCardProps) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.07, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 transition-colors hover:border-accent/40',
        bentoSpan && index === 0 ? 'md:col-span-2 md:row-span-2' : ''
      )}
    >
      <Link href={`/projects/${project.slug}`} className="flex h-full flex-col">
        <div
          className={cn(
            'relative w-full overflow-hidden bg-surface',
            bentoSpan && index === 0 ? 'aspect-[4/3] md:aspect-auto md:min-h-[380px] md:flex-1' : 'aspect-[4/3]'
          )}
        >
          {project.cover_image ? (
            <Image
              src={project.cover_image}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes={
                bentoSpan && index === 0
                  ? '(max-width: 768px) 100vw, 66vw'
                  : '(max-width: 768px) 100vw, 33vw'
              }
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top_right,hsl(var(--accent)/0.18),transparent_65%)] p-6">
              <span className="font-display text-2xl font-bold text-[hsl(var(--muted))]/50">
                {project.title}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          <div className="absolute left-4 top-4 flex items-center gap-2">
            {project.category && (
              <span className="rounded-full bg-[hsl(var(--background))]/85 px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-md">
                {project.category.name}
              </span>
            )}
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-[hsl(var(--accent-foreground))]">
                <Star size={11} className="fill-current" />
                Featured
              </span>
            )}
          </div>

          <span
            aria-hidden="true"
            className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-accent text-[hsl(var(--accent-foreground))] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ArrowUpRight size={18} />
          </span>
        </div>

        <div className="flex flex-col justify-between gap-3 p-6">
          <div>
            <div className="flex items-center justify-between gap-3 text-xs text-[hsl(var(--muted))]">
              <span>{project.client_name || 'Studio Project'}</span>
              {project.completed_at && <span>{formatDate(project.completed_at, 'yyyy')}</span>}
            </div>
            <h3 className="mt-2 font-display text-xl font-bold tracking-tight transition-colors group-hover:text-accent md:text-2xl">
              {project.title}
            </h3>
            {project.short_desc && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[hsl(var(--muted))]">
                {project.short_desc}
              </p>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
