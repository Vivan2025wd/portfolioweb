import {
  BookOpen,
  Compass,
  Feather,
  Frame,
  Layers,
  Layout,
  Package,
  Palette,
  PenTool,
  Shapes,
  Sparkles,
  Type,
  type LucideIcon,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils/format'
import type { Service } from '@/lib/types'

const ICON_MAP: Record<string, LucideIcon> = {
  Palette,
  Shapes,
  Layers,
  Sparkles,
  BookOpen,
  Package,
  PenTool,
  Type,
  Layout,
  Frame,
  Compass,
  Feather,
}

export function ServiceCard({ service, index = 0 }: { service: Service; index?: number }) {
  const IconComponent = (service.icon && ICON_MAP[service.icon]) || Palette

  return (
    <div className="group flex flex-col justify-between rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:bg-[hsl(var(--surface))]">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-[hsl(var(--accent-foreground))]">
            <IconComponent size={22} />
          </div>
          <span className="font-display text-sm text-[hsl(var(--muted))]">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <h3 className="mt-6 font-display text-2xl font-bold tracking-tight">
          {service.title}
        </h3>

        {service.description && (
          <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--muted))]">
            {service.description}
          </p>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-[hsl(var(--border))] pt-4 text-xs">
        <span className="uppercase tracking-[0.15em] text-[hsl(var(--muted))]">
          Starting from
        </span>
        <span className="font-semibold text-[hsl(var(--foreground))]">
          {service.starting_price !== null ? formatCurrency(service.starting_price) : 'Custom quote'}
        </span>
      </div>
    </div>
  )
}
