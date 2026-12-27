'use client'

import { useRef } from 'react'
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ImageUploader, type UploadedAssetResult } from './image-uploader'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import type { ProjectImageInput } from '@/lib/validations/project'

interface ImageGalleryManagerProps {
  images: ProjectImageInput[]
  coverImage: string | null | undefined
  visibility: 'public' | 'draft'
  onImagesChange: (next: ProjectImageInput[]) => void
  onSelectCover: (url: string) => void
}

export function ImageGalleryManager({
  images,
  coverImage,
  visibility,
  onImagesChange,
  onSelectCover,
}: ImageGalleryManagerProps) {
  const replaceInputRef = useRef<HTMLInputElement | null>(null)
  const replaceIndexRef = useRef<number | null>(null)

  const handleUploaded = (assets: UploadedAssetResult[]) => {
    const startOrder = images.length
    const additions: ProjectImageInput[] = assets.map((asset, i) => ({
      url: asset.url,
      storage_path: asset.storagePath,
      bucket: asset.bucket,
      alt_text: '',
      sort_order: startOrder + i,
    }))
    const next = [...images, ...additions]
    onImagesChange(next)
    if (!coverImage && additions[0]) {
      onSelectCover(additions[0].url)
    }
  }

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= images.length) return
    const copy = [...images]
    const [moved] = copy.splice(index, 1)
    copy.splice(target, 0, moved)
    onImagesChange(copy.map((item, idx) => ({ ...item, sort_order: idx })))
  }

  const updateAlt = (index: number, alt: string) => {
    const copy = [...images]
    copy[index] = { ...copy[index], alt_text: alt }
    onImagesChange(copy)
  }

  const removeImage = (index: number) => {
    const removed = images[index]
    const next = images
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, sort_order: idx }))
    onImagesChange(next)
    if (removed && coverImage === removed.url) {
      onSelectCover(next[0]?.url ?? '')
    }
  }

  const triggerReplace = (index: number) => {
    replaceIndexRef.current = index
    replaceInputRef.current?.click()
  }

  const handleReplaceFile = async (file: File) => {
    const idx = replaceIndexRef.current
    if (idx === null) return

    const formData = new FormData()
    formData.append('file', file)
    formData.append('purpose', 'project')
    formData.append('visibility', visibility)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok || !data.url) {
        toast.error(data.error || 'Failed to replace image.')
        return
      }
      const oldUrl = images[idx]?.url
      const copy = [...images]
      copy[idx] = {
        ...copy[idx],
        url: data.url,
        bucket: data.bucket,
        storage_path: data.storagePath,
      }
      onImagesChange(copy)
      if (coverImage === oldUrl) {
        onSelectCover(data.url)
      }
      toast.success('Gallery image replaced.')
    } catch {
      toast.error('Network error while replacing image.')
    }
  }

  return (
    <div className="space-y-5">
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) {
            void handleReplaceFile(f)
            e.target.value = ''
          }
        }}
      />

      <ImageUploader
        purpose="project"
        visibility={visibility}
        multiple
        label="Upload project gallery images"
        hint="Drag & drop multiple images (JPEG, PNG, WebP, AVIF up to 10 MB). Draft media stays private until published."
        onUploaded={handleUploaded}
      />

      {images.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, index) => {
            const isCover = coverImage === img.url
            return (
              <div
                key={`${img.url}-${index}`}
                className={cn(
                  'flex flex-col overflow-hidden rounded-2xl border bg-[hsl(var(--surface))]/50',
                  isCover ? 'border-accent ring-1 ring-accent' : 'border-[hsl(var(--border))]'
                )}
              >
                <div className="relative aspect-[4/3] bg-[hsl(var(--background))]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt_text || `Gallery item ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {isCover && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-[hsl(var(--accent-foreground))]">
                      <Star size={11} className="fill-current" />
                      Cover
                    </span>
                  )}
                  <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">
                    #{index + 1}
                  </span>
                </div>

                <div className="flex-1 space-y-3 p-3.5">
                  <Input
                    value={img.alt_text ?? ''}
                    onChange={(e) => updateAlt(index, e.target.value)}
                    placeholder="Alt text for accessibility & SEO..."
                    aria-label={`Alt text for image ${index + 1}`}
                    className="h-9 text-xs"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(index, -1)}
                        disabled={index === 0}
                        aria-label="Move image earlier"
                        className="rounded-lg border border-[hsl(var(--border))] p-1.5 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] disabled:opacity-30"
                      >
                        <ArrowLeft size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(index, 1)}
                        disabled={index === images.length - 1}
                        aria-label="Move image later"
                        className="rounded-lg border border-[hsl(var(--border))] p-1.5 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] disabled:opacity-30"
                      >
                        <ArrowRight size={13} />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {!isCover && (
                        <button
                          type="button"
                          onClick={() => onSelectCover(img.url)}
                          className="rounded-lg border border-[hsl(var(--border))] px-2 py-1 text-[11px] font-semibold hover:border-accent hover:text-accent"
                        >
                          Set Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => triggerReplace(index)}
                        title="Replace image"
                        aria-label="Replace image"
                        className="rounded-lg border border-[hsl(var(--border))] p-1.5 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                      >
                        <ImagePlus size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        title="Remove image"
                        aria-label="Remove image"
                        className="rounded-lg border border-[hsl(var(--border))] p-1.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
