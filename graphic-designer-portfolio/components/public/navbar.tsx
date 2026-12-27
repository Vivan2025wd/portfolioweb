'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeToggle } from './theme-toggle'
import { cn } from '@/lib/utils/cn'

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/services', label: 'Services' },
  { href: '/contact', label: 'Contact' },
]

interface NavbarProps {
  brandName?: string
  logoUrl?: string | null
}

export function Navbar({ brandName = 'Studio', logoUrl }: NavbarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/80 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"
      >
        <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={brandName}
              width={120}
              height={32}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <span>
              {brandName}
              <span className="text-accent">.</span>
            </span>
          )}
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    'relative py-1 text-sm font-medium transition-colors hover:text-accent',
                    active ? 'text-accent' : 'text-[hsl(var(--muted))]'
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="navbar-indicator"
                      className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-accent"
                    />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/contact"
            className="hidden rounded-full bg-accent px-5 py-2 text-sm font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90 md:inline-block"
          >
            Hire Me
          </Link>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-lg p-2 text-[hsl(var(--foreground))] hover:bg-[hsl(var(--foreground))]/5 md:hidden"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[hsl(var(--border))] md:hidden"
          >
            <ul className="flex flex-col gap-1 px-6 py-4">
              {links.map((link) => {
                const active =
                  link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        active
                          ? 'bg-accent/10 text-accent'
                          : 'hover:bg-[hsl(var(--foreground))]/5'
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
              <li>
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="mt-2 block rounded-full bg-accent px-5 py-2.5 text-center text-sm font-semibold text-[hsl(var(--accent-foreground))]"
                >
                  Hire Me
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
