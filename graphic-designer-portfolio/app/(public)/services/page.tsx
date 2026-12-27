import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ServiceCard } from '@/components/public/service-card'
import { Reveal } from '@/components/shared/motion'
import { getPublicServices } from '@/lib/queries/public'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Logo design, brand identity systems, packaging design, social media graphics, and custom graphic design services.',
}

export default async function ServicesPage() {
  const services = await getPublicServices()

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Capabilities &amp; Offerings
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Focused Design Services Built Around Brand Clarity
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[hsl(var(--muted))]">
          Every project is tailored to your brief, timeline, and production requirements—from foundational logo marks to full-scale packaging and campaign systems.
        </p>
      </Reveal>

      {services.length > 0 ? (
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={index * 0.06}>
              <ServiceCard service={service} index={index} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-14 rounded-3xl border border-dashed border-[hsl(var(--border))] p-12 text-center text-[hsl(var(--muted))]">
          Services will appear here once configured in the dashboard.
        </div>
      )}

      <Reveal delay={0.2}>
        <div className="mt-20 rounded-[2.5rem] border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/60 p-8 md:p-14">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Custom Briefs
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
                Need a custom scope or ongoing retainer?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--muted))]">
                Share your objectives, deliverables, and desired launch window to receive a tailored proposal and transparent timeline.
              </p>
            </div>
            <div className="flex lg:justify-end">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
              >
                Request a Proposal
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
