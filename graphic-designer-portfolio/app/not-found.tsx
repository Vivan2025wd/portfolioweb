import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        404 — Page Not Found
      </p>
      <h1 className="mt-4 font-display text-5xl font-bold tracking-tight md:text-6xl">
        Lost in the margins.
      </h1>
      <p className="mt-4 max-w-md text-base text-[hsl(var(--muted))]">
        The page or project you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] transition hover:opacity-90"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>
    </main>
  )
}
