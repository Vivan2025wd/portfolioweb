'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, FileText, Image as ImageIcon, Lock, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteMediaAsset } from '@/lib/actions/images'
import { ImageUploader } from './image-uploader'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { Badge } from '@/components/ui/badge'
import { formatFileSize } from '@/lib/utils/format'
import type { MediaAsset } from '@/lib/types'

export function MediaLibraryManager({ assets }: { assets: MediaAsset[] }) {
  const router = useRouter()
  const [bucketFilter, setBucketFilter] = useState<'all' | 'portfolio-public' | 'portfolio-drafts'>(
    'all'
  )
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null)
  const [busy, setBusy] = useState(false)

  const filtered = useMemo(() => {
    if (bucketFilter === 'all') return assets
    return assets.filter((a) => a.bucket === bucketFilter)
  }, [assets, bucketFilter])

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Asset URL copied to clipboard.')
    } catch {
      toast.error('Unable to copy URL.')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    const res = await deleteMediaAsset(deleteTarget.bucket, deleteTarget.path)
    setBusy(false)

    if (!res.success) {
      toast.error(res.error || 'Could not delete file.')
      return
    }

    toast.success('Media asset deleted from storage.')
    setDeleteTarget(null)
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <ImageUploader
        purpose="media"
        visibility="public"
        multiple
        label="Upload media to public library"
        hint="Drag & drop standalone assets (JPEG, PNG, WebP, AVIF up to 10 MB)."
        onUploaded={() => router.refresh()}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {(
            [
              { id: 'all', label: 'All Media' },
              { id: 'portfolio-public', label: 'Public Bucket' },
              { id: 'portfolio-drafts', label: 'Private Drafts' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBucketFilter(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                bucketFilter === tab.id
                  ? 'bg-accent text-[hsl(var(--accent-foreground))]'
                  : 'border border-[hsl(var(--border))] text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[hsl(var(--muted))]">
          {filtered.length} {filtered.length === 1 ? 'file' : 'files'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No media files yet"
          description="Uploaded project images, profile portraits, and brand assets appear here."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const isImage = asset.mimeType.startsWith('image/')
            const inUse =
              asset.usedInProjects.length > 0 || asset.usedInProfileOrSettings

            return (
              <div
                key={`${asset.bucket}:${asset.path}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/45"
              >
                <div className="relative aspect-[4/3] bg-[hsl(var(--background))]">
                  {isImage && asset.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-[hsl(var(--muted))]">
                      <FileText size={28} />
                      <span className="mt-2 text-xs">{asset.mimeType}</span>
                    </div>
                  )}

                  <span className="absolute left-3 top-3">
                    <Badge
                      variant={asset.bucket === 'portfolio-public' ? 'success' : 'warning'}
                    >
                      {asset.bucket === 'portfolio-drafts' && <Lock size={10} />}
                      {asset.bucket === 'portfolio-public' ? 'Public' : 'Draft Private'}
                    </Badge>
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <p className="truncate text-xs font-semibold" title={asset.path}>
                      {asset.path}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[hsl(var(--muted))]">
                      {formatFileSize(asset.size)} · {asset.mimeType}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {asset.usedInProjects.map((p) => (
                        <span
                          key={p.id}
                          className="rounded-md bg-[hsl(var(--background))] px-2 py-0.5 text-[10px] font-medium"
                        >
                          {p.title}
                        </span>
                      ))}
                      {asset.usedInProfileOrSettings && (
                        <span className="rounded-md bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent">
                          Profile / Site Asset
                        </span>
                      )}
                      {!inUse && (
                        <span className="text-[11px] text-[hsl(var(--muted))]">
                          Unused asset
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[hsl(var(--border))] pt-3">
                    <button
                      type="button"
                      onClick={() => void handleCopy(asset.url)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--muted))] hover:text-accent"
                    >
                      <Copy size={13} />
                      Copy URL
                    </button>
                    <button
                      type="button"
                      disabled={inUse}
                      onClick={() => setDeleteTarget(asset)}
                      title={
                        inUse
                          ? 'Cannot delete while referenced by a project or setting'
                          : 'Delete file'
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:underline disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={busy}
        title="Delete Media File"
        description={`Permanently delete "${deleteTarget?.path}" from Supabase Storage?`}
        confirmLabel="Delete File"
      />
    </div>
  )
}
