'use client'

import { useCallback, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, FileText, RefreshCw, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'
import { formatFileSize } from '@/lib/utils/format'
import { MAX_IMAGE_SIZE_BYTES, isAllowedImageType } from '@/lib/utils/image'

export interface UploadedAssetResult {
  url: string
  bucket: 'portfolio-public' | 'portfolio-drafts'
  storagePath: string
  mimeType: string
  size: number
  width?: number | null
  height?: number | null
}

interface UploadTask {
  id: string
  file: File
  name: string
  size: number
  progress: number
  status: 'uploading' | 'done' | 'error'
  error?: string
  previewUrl?: string
}

interface ImageUploaderProps {
  purpose?: 'project' | 'profile' | 'resume' | 'logo' | 'favicon' | 'media'
  visibility?: 'public' | 'draft'
  multiple?: boolean
  accept?: string
  label?: string
  hint?: string
  maxDimension?: number
  onUploaded: (assets: UploadedAssetResult[]) => void
  className?: string
}

export function ImageUploader({
  purpose = 'project',
  visibility = 'draft',
  multiple = true,
  accept,
  label = 'Drag and drop artwork here, or click to browse',
  hint = 'Supports JPEG, PNG, WebP, and AVIF up to 10 MB. Automatically optimized for fast loading.',
  maxDimension = 2400,
  onUploaded,
  className,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const [tasks, setTasks] = useState<UploadTask[]>([])

  const resolvedAccept =
    accept ??
    (purpose === 'resume'
      ? 'application/pdf,.pdf'
      : purpose === 'logo' || purpose === 'favicon'
      ? 'image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/x-icon,.ico,.svg'
      : 'image/jpeg,image/png,image/webp,image/avif')

  const validateFile = useCallback(
    (file: File): string | null => {
      if (file.size <= 0) return 'File is empty.'
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return `File exceeds 10 MB (${formatFileSize(file.size)}).`
      }

      if (purpose === 'resume') {
        if (file.type !== 'application/pdf') return 'Resume must be a PDF document.'
        return null
      }

      if (purpose === 'logo' || purpose === 'favicon') {
        const ok =
          isAllowedImageType(file.type) ||
          file.type === 'image/svg+xml' ||
          file.type === 'image/x-icon' ||
          file.type === 'image/vnd.microsoft.icon'
        if (!ok) return 'Unsupported logo/favicon format.'
        return null
      }

      if (!isAllowedImageType(file.type)) {
        return 'Unsupported format. Use JPEG, PNG, WebP, or AVIF.'
      }

      return null
    },
    [purpose]
  )

  const uploadSingle = useCallback(
    (task: UploadTask): Promise<UploadedAssetResult | null> => {
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest()
        const formData = new FormData()
        formData.append('file', task.file)
        formData.append('purpose', purpose)
        formData.append('visibility', visibility)
        formData.append('maxDimension', String(maxDimension))

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const pct = Math.min(99, Math.round((event.loaded / event.total) * 100))
            setTasks((prev) =>
              prev.map((t) => (t.id === task.id ? { ...t, progress: pct } : t))
            )
          }
        }

        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText || '{}')
            if (xhr.status >= 200 && xhr.status < 300 && data.url) {
              setTasks((prev) =>
                prev.map((t) =>
                  t.id === task.id ? { ...t, progress: 100, status: 'done' } : t
                )
              )
              resolve(data as UploadedAssetResult)
            } else {
              const errMsg = data.error || 'Upload failed.'
              setTasks((prev) =>
                prev.map((t) =>
                  t.id === task.id ? { ...t, status: 'error', error: errMsg } : t
                )
              )
              toast.error(`${task.name}: ${errMsg}`)
              resolve(null)
            }
          } catch {
            setTasks((prev) =>
              prev.map((t) =>
                t.id === task.id
                  ? { ...t, status: 'error', error: 'Invalid server response.' }
                  : t
              )
            )
            resolve(null)
          }
        }

        xhr.onerror = () => {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === task.id ? { ...t, status: 'error', error: 'Network error.' } : t
            )
          )
          resolve(null)
        }

        xhr.open('POST', '/api/upload')
        xhr.send(formData)
      })
    },
    [maxDimension, purpose, visibility]
  )

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList)
      if (incoming.length === 0) return

      const selected = multiple ? incoming : [incoming[0]]
      const validTasks: UploadTask[] = []

      for (const file of selected) {
        const err = validateFile(file)
        if (err) {
          toast.error(`${file.name}: ${err}`)
          continue
        }
        const previewUrl = file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : undefined

        validTasks.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          name: file.name,
          size: file.size,
          progress: 0,
          status: 'uploading',
          previewUrl,
        })
      }

      if (validTasks.length === 0) return

      setTasks((prev) => [...validTasks, ...prev].slice(0, 12))

      const results = await Promise.all(validTasks.map(uploadSingle))
      const succeeded = results.filter((r): r is UploadedAssetResult => r !== null)
      if (succeeded.length > 0) {
        onUploaded(succeeded)
        toast.success(
          succeeded.length === 1
            ? 'File uploaded and optimized.'
            : `${succeeded.length} files uploaded and optimized.`
        )
      }
    },
    [multiple, onUploaded, uploadSingle, validateFile]
  )

  const retryTask = async (task: UploadTask) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id ? { ...t, status: 'uploading', progress: 0, error: undefined } : t
      )
    )
    const res = await uploadSingle(task)
    if (res) {
      onUploaded([res])
      toast.success('Upload succeeded on retry.')
    }
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (e.dataTransfer.files) {
            void handleFiles(e.dataTransfer.files)
          }
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
          dragging
            ? 'border-accent bg-accent/10'
            : 'border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 hover:border-accent/50 hover:bg-[hsl(var(--surface))]/70'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={resolvedAccept}
          className="hidden"
          onChange={(e) => {
            if (e.target.files) {
              void handleFiles(e.target.files)
              e.target.value = ''
            }
          }}
        />
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <UploadCloud size={22} />
        </div>
        <p className="mt-3 text-sm font-semibold">{label}</p>
        <p className="mt-1 max-w-md text-xs text-[hsl(var(--muted))]">{hint}</p>
      </div>

      {tasks.length > 0 && (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center gap-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-3"
            >
              {task.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={task.previewUrl}
                  alt={task.name}
                  className="h-10 w-10 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--background))] text-[hsl(var(--muted))]">
                  <FileText size={18} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium">{task.name}</span>
                  <span className="shrink-0 text-[hsl(var(--muted))]">
                    {task.status === 'uploading'
                      ? `${task.progress}%`
                      : formatFileSize(task.size)}
                  </span>
                </div>
                {task.status === 'uploading' && (
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[hsl(var(--background))]">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-200"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                )}
                {task.status === 'error' && (
                  <p className="mt-1 text-xs text-red-500">{task.error}</p>
                )}
              </div>

              {task.status === 'done' && (
                <CheckCircle2 size={17} className="shrink-0 text-emerald-500" />
              )}
              {task.status === 'error' && (
                <div className="flex items-center gap-1.5">
                  <AlertCircle size={16} className="text-red-500" />
                  <button
                    type="button"
                    onClick={() => void retryTask(task)}
                    aria-label="Retry upload"
                    className="rounded-lg p-1 text-xs font-medium text-accent hover:bg-accent/10"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
