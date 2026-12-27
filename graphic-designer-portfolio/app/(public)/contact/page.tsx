import type { Metadata } from 'next'
import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react'
import { ContactForm } from '@/components/public/contact-form'
import { Reveal } from '@/components/shared/motion'
import { getPublicProfile } from '@/lib/queries/public'
import type { SocialLinks } from '@/lib/types'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch for brand identity, logo design, packaging, editorial layout, or creative direction inquiries.',
}

export default async function ContactPage() {
  const profile = await getPublicProfile()
  const socials = (profile?.social_links ?? {}) as SocialLinks
  const activeSocials = Object.entries(socials).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0
  )

  const whatsappDigits = profile?.whatsapp?.replace(/[^0-9]/g, '') ?? ''
  const whatsappHref = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Get in Touch
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Let&rsquo;s Shape Something Memorable Together
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[hsl(var(--muted))]">
          Share your project timeline, deliverables, or brand challenge below. Every inquiry is reviewed personally.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <div className="space-y-6">
            <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-3.5 py-1 text-xs font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {profile?.availability ?? 'Available for select projects'}
              </div>

              <div className="mt-7 space-y-5">
                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-start gap-3.5 group"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <Mail size={18} />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[hsl(var(--muted))]">
                        Direct Email
                      </p>
                      <p className="mt-0.5 text-sm font-semibold transition group-hover:text-accent">
                        {profile.email}
                      </p>
                    </div>
                  </a>
                )}

                {profile?.phone && (
                  <a
                    href={`tel:${profile.phone}`}
                    className="flex items-start gap-3.5 group"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <Phone size={18} />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[hsl(var(--muted))]">
                        Phone
                      </p>
                      <p className="mt-0.5 text-sm font-semibold transition group-hover:text-accent">
                        {profile.phone}
                      </p>
                    </div>
                  </a>
                )}
              </div>

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle size={17} />
                  Message on WhatsApp
                </a>
              )}
            </div>

            {activeSocials.length > 0 && (
              <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  Social Channels
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {activeSocials.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--border))] px-4 py-2 text-xs font-semibold capitalize transition hover:border-accent hover:text-accent"
                    >
                      {platform}
                      <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-7 md:p-10">
            <h2 className="font-display text-2xl font-bold">Project Inquiry</h2>
            <p className="mt-2 mb-8 text-sm text-[hsl(var(--muted))]">
              Fields marked with * are required.
            </p>
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </div>
  )
}
