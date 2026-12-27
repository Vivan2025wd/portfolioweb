import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  hint?: string
  accent?: boolean
}

export function StatCard({ label, value, icon: Icon, hint, accent }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-5 transition-colors',
        accent && 'border-accent/35 bg-accent/5'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
          {label}
        </span>
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            accent ? 'bg-accent/15 text-accent' : 'bg-[hsl(var(--background))] text-[hsl(var(--muted))]'
          )}
        >
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-[hsl(var(--muted))]">{hint}</p>}
    </div>
  )
}
