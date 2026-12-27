import { cn } from '@/lib/utils/cn'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-shimmer rounded-2xl bg-[linear-gradient(90deg,hsl(var(--surface))_25%,hsl(var(--foreground)/0.06)_50%,hsl(var(--surface))_75%)] bg-[length:200%_100%]',
        className
      )}
    />
  )
}
