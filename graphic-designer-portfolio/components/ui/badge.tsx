import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[hsl(var(--foreground))]/8 text-[hsl(var(--foreground))]',
        accent: 'bg-accent/15 text-accent border border-accent/25',
        success: 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/25',
        warning: 'bg-amber-500/15 text-amber-500 border border-amber-500/25',
        danger: 'bg-red-500/15 text-red-500 border border-red-500/25',
        outline: 'border border-[hsl(var(--border))] text-[hsl(var(--muted))]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
