import Link from 'next/link'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import type { DesignerProfile, SocialLinks, WebsiteSettings } from '@/lib/types'

interface FooterProps {
  profile: DesignerProfile | null
  settings: WebsiteSettings | null
}

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/services', label: 'Services' },
  { href: '/contact', label: 'Contact' },
]

export function Footer({ profile, settings }: FooterProps) {
  const socials = (profile?.social_links ?? {}) as SocialLinks
  const socialEntries = Object.entries(socials).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0
  )

  return (
    <footer className="border-t border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-display text-2xl font-bold tracking-tight">
              {profile?.name ?? 'Studio'}
              <span className="text-accent">.</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[hsl(var(--muted))]">
              {settings?.footer_text ||
                profile?.hero_intro ||
                'Independent graphic design studio crafting brand identities, typography, and editorial visuals.'}
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-3.5 py-1.5 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {profile?.availability ?? 'Available for select projects'}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[hsl(var(--foreground))]/80 transition hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
              Connect
            </p>
            <div className="mt-4 space-y-3 text-sm">
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-2 text-[hsl(var(--foreground))]/80 transition hover:text-accent"
                >
                  <Mail size={15} />
                  <span>{profile.email}</span>
                </a>
              )}
              {profile?.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className="flex items-center gap-2 text-[hsl(var(--foreground))]/80 transition hover:text-accent"
                >
                  <Phone size={15} />
                  <span>{profile.phone}</span>
                </a>
              )}
              {socialEntries.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {socialEntries.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[hsl(var(--border))] px-3 py-1 text-xs font-medium capitalize transition hover:border-accent hover:text-accent"
                    >
                      {platform}
                      <ArrowUpRight size={12} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[hsl(var(--border))] pt-6 text-xs text-[hsl(var(--muted))] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {profile?.name ?? 'Studio'}. All rights reserved.
          </p>
          <p>Designed with editorial discipline &amp; precision.</p>
        </div>
      </div>
    </footer>
  )
}
