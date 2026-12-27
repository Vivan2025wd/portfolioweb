import { Skeleton } from '@/components/ui/skeleton'

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-6 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <Skeleton className="h-7 w-44 rounded-full" />
          <Skeleton className="h-16 w-full max-w-xl" />
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-6 w-full max-w-lg" />
          <div className="flex gap-4 pt-4">
            <Skeleton className="h-12 w-40 rounded-full" />
            <Skeleton className="h-12 w-32 rounded-full" />
          </div>
        </div>
        <Skeleton className="aspect-[4/5] w-full rounded-[2rem]" />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
      </div>
    </div>
  )
}
