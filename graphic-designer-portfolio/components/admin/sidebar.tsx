'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  FolderPlus,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Tags,
  User,
  X,
} from 'lucide-react'
import { ThemeToggle } from '@/components/public/theme-toggle'
import { logoutAdmin } from '@/lib/actions/auth'
import { cn } from '@/lib/utils/cn'

const navItems = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/projects/new', label: 'Add New Project', icon: FolderPlus },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/services', label: 'Services', icon: Briefcase },
  { href: '/admin/profile', label: 'Profile Settings', icon: User },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
  { href: '/admin/settings', label: 'Website Settings', icon: Settings },
]

export function AdminSidebar({
  unreadMessages = 0,
  adminEmail,
}: {
  unreadMessages?: number
  adminEmail?: string | null
}) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon
        const active =
          item.href === '/admin/projects'
            ? pathname === '/admin/projects' ||
              (pathname.startsWith('/admin/projects/') &&
                pathname !== '/admin/projects/new')
            : pathname === item.href

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-accent text-[hsl(var(--accent-foreground))] shadow-sm'
                : 'text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]'
            )}
          >
            <span className="flex items-center gap-3">
              <Icon size={17} />
              {item.label}
            </span>
            {item.href === '/admin/messages' && unreadMessages > 0 && (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-bold',
                  active
                    ? 'bg-black/20 text-white'
                    : 'bg-accent/15 text-accent'
                )}
              >
                {unreadMessages}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/admin/dashboard" className="font-display text-lg font-bold">
          Studio Admin<span className="text-accent">.</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle admin menu"
            className="rounded-lg p-2 hover:bg-[hsl(var(--foreground))]/5"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--background))]">
            <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-5 py-4">
              <span className="font-display text-lg font-bold">
                Studio Admin<span className="text-accent">.</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            {renderLinks(() => setMobileOpen(false))}
            <div className="border-t border-[hsl(var(--border))] p-4 space-y-2">
              <Link
                href="/"
                target="_blank"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
              >
                <ExternalLink size={15} />
                View Live Portfolio
              </Link>
              <form action={logoutAdmin}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 lg:flex">
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-5 py-5">
          <div>
            <Link href="/admin/dashboard" className="font-display text-xl font-bold">
              Studio<span className="text-accent">.</span>
            </Link>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-[hsl(var(--muted))]">
              Owner Dashboard
            </p>
          </div>
          <ThemeToggle />
        </div>

        {renderLinks()}

        <div className="border-t border-[hsl(var(--border))] p-4 space-y-2">
          {adminEmail && (
            <p className="truncate px-3 text-[11px] text-[hsl(var(--muted))]" title={adminEmail}>
              Signed in as {adminEmail}
            </p>
          )}
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[hsl(var(--muted))] transition hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
          >
            <ExternalLink size={15} />
            View Public Portfolio
          </Link>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
            >
              <LogOut size={15} />
              Logout
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}
