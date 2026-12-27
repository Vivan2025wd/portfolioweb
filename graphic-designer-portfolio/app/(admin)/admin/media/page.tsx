import { requireAdminPage } from '@/lib/auth/admin'
import { getMediaLibrary } from '@/lib/actions/images'
import { MediaLibraryManager } from '@/components/admin/media-library-manager'

export const dynamic = 'force-dynamic'

export default async function AdminMediaPage() {
  await requireAdminPage()
  const result = await getMediaLibrary()

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Supabase Storage
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-[hsl(var(--muted))]">
          Inspect public and private draft assets, copy URLs, and safely remove unused files.
        </p>
      </div>

      {!result.success ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-500">
          {result.error || 'Could not load media library.'}
        </div>
      ) : (
        <MediaLibraryManager assets={result.data ?? []} />
      )}
    </div>
  )
}
