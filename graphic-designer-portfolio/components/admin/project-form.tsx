'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, Plus, Save, Send, Star, X } from 'lucide-react'
import { toast } from 'sonner'
import { createProject, updateProject } from '@/lib/actions/projects'
import { projectSchema, type ProjectFormValues } from '@/lib/validations/project'
import { generateSlug } from '@/lib/utils/slug'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { ImageUploader } from './image-uploader'
import { ImageGalleryManager } from './image-gallery-manager'
import type { Category, ProjectWithDetails } from '@/lib/types'

interface ProjectFormProps {
  categories: Category[]
  initialProject?: ProjectWithDetails | null
  suggestedTools?: string[]
}

export function ProjectForm({
  categories,
  initialProject,
  suggestedTools = [
    'Adobe Illustrator',
    'Adobe InDesign',
    'Adobe Photoshop',
    'Figma',
    'Glyphs',
    'Blender',
  ],
}: ProjectFormProps) {
  const router = useRouter()
  const isEditing = Boolean(initialProject?.id)

  const [slugLocked, setSlugLocked] = useState(isEditing)
  const [toolInput, setToolInput] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)

  const defaultValues: ProjectFormValues = {
    title: initialProject?.title ?? '',
    slug: initialProject?.slug ?? '',
    short_desc: initialProject?.short_desc ?? '',
    description: initialProject?.description ?? '',
    objectives: initialProject?.objectives ?? '',
    creative_process: initialProject?.creative_process ?? '',
    category_id: initialProject?.category_id ?? '',
    client_name: initialProject?.client_name ?? '',
    completed_at: initialProject?.completed_at ?? '',
    tools: initialProject?.tools ?? [],
    cover_image: initialProject?.cover_image ?? '',
    external_url: initialProject?.external_url ?? '',
    featured: initialProject?.featured ?? false,
    status: initialProject?.status ?? 'draft',
    sort_order: initialProject?.sort_order ?? 0,
    seo_title: initialProject?.seo_title ?? '',
    seo_description: initialProject?.seo_description ?? '',
    images:
      initialProject?.images.map((img, idx) => ({
        id: img.id,
        url: img.url,
        storage_path: img.storage_path,
        bucket: (img.bucket as 'portfolio-public' | 'portfolio-drafts') ?? 'portfolio-drafts',
        alt_text: img.alt_text ?? '',
        sort_order: img.sort_order ?? idx,
      })) ?? [],
  }

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues,
  })

  const watchedValues = watch()

  // Warn before closing tab if form has unsaved edits
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  const handleTitleChange = (titleValue: string) => {
    setValue('title', titleValue, { shouldDirty: true, shouldValidate: true })
    if (!slugLocked) {
      setValue('slug', generateSlug(titleValue), { shouldDirty: true })
    }
  }

  const addTool = (raw: string) => {
    const clean = raw.trim()
    if (!clean) return
    const current = watchedValues.tools ?? []
    if (!current.includes(clean)) {
      setValue('tools', [...current, clean], { shouldDirty: true })
    }
    setToolInput('')
  }

  const removeTool = (tool: string) => {
    const current = watchedValues.tools ?? []
    setValue(
      'tools',
      current.filter((t) => t !== tool),
      { shouldDirty: true }
    )
  }

  const submitWithStatus = (forcedStatus?: 'draft' | 'published') =>
    handleSubmit(async (values) => {
      const payload: ProjectFormValues = {
        ...values,
        status: forcedStatus ?? values.status,
      }

      const res = isEditing && initialProject
        ? await updateProject(initialProject.id, payload)
        : await createProject(payload)

      if (!res.success) {
        toast.error(res.error || 'Failed to save project.')
        return
      }

      toast.success(
        payload.status === 'published'
          ? 'Project published to live portfolio.'
          : 'Project saved as draft.'
      )
      router.push('/admin/projects')
      router.refresh()
    })

  const selectedCategoryName =
    categories.find((c) => c.id === watchedValues.category_id)?.name ?? 'Uncategorized'

  return (
    <>
      <form onSubmit={submitWithStatus()} className="space-y-10" noValidate>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/60 px-5 py-4">
          <div className="flex items-center gap-3">
            <Badge variant={watchedValues.status === 'published' ? 'success' : 'warning'}>
              {watchedValues.status === 'published' ? 'Published' : 'Draft'}
            </Badge>
            {isDirty && (
              <span className="text-xs font-medium text-amber-500">
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye size={15} />
              Preview
            </Button>
            <Button
              type="button"
              variant="secondary"
              loading={isSubmitting}
              onClick={submitWithStatus('draft')}
            >
              <Save size={15} />
              Save Draft
            </Button>
            <Button
              type="button"
              loading={isSubmitting}
              onClick={submitWithStatus('published')}
            >
              <Send size={15} />
              {watchedValues.status === 'published' ? 'Update & Publish' : 'Publish Live'}
            </Button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          {/* ── LEFT COLUMN: CORE CASE STUDY CONTENT ─────────────────────── */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-5">
              <h2 className="font-display text-xl font-bold">Core Details</h2>

              <div>
                <label htmlFor="project-title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Project Title *
                </label>
                <Input
                  id="project-title"
                  placeholder="e.g. Kanso Botanicals — Packaging System"
                  value={watchedValues.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="project-slug" className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    URL Slug *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugLocked(false)
                      setValue('slug', generateSlug(watchedValues.title), {
                        shouldDirty: true,
                      })
                    }}
                    className="text-[11px] font-medium text-accent hover:underline"
                  >
                    Regenerate from title
                  </button>
                </div>
                <Input
                  id="project-slug"
                  placeholder="kanso-botanicals-packaging-system"
                  {...register('slug', {
                    onChange: () => setSlugLocked(true),
                  })}
                />
                <p className="mt-1 text-[11px] text-[hsl(var(--muted))]">
                  Public URL: /projects/{watchedValues.slug || 'your-project-slug'}
                </p>
                {errors.slug && (
                  <p className="mt-1 text-xs text-red-500">{errors.slug.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="project-short-desc" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Short Summary
                </label>
                <Textarea
                  id="project-short-desc"
                  rows={2}
                  placeholder="Concise 1-2 sentence hook displayed on portfolio cards..."
                  {...register('short_desc')}
                />
                {errors.short_desc && (
                  <p className="mt-1 text-xs text-red-500">{errors.short_desc.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="project-overview" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Project Overview
                </label>
                <Textarea
                  id="project-overview"
                  rows={5}
                  placeholder="Full context, brand story, and deliverables..."
                  {...register('description')}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="project-objectives" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Design Objectives
                  </label>
                  <Textarea
                    id="project-objectives"
                    rows={4}
                    placeholder="What visual or strategic goals did this project solve?"
                    {...register('objectives')}
                  />
                </div>

                <div>
                  <label htmlFor="project-process" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Creative Process
                  </label>
                  <Textarea
                    id="project-process"
                    rows={4}
                    placeholder="Research, sketches, typography experiments, and production..."
                    {...register('creative_process')}
                  />
                </div>
              </div>
            </div>

            {/* ── COVER & GALLERY IMAGES ────────────────────────────────── */}
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold">Cover &amp; Gallery Media</h2>
                <p className="mt-1 text-xs text-[hsl(var(--muted))]">
                  Draft project uploads stay in private storage until published.
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Cover Image
                </label>
                {watchedValues.cover_image && (
                  <div className="relative aspect-[16/9] max-w-md overflow-hidden rounded-2xl border border-[hsl(var(--border))]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={watchedValues.cover_image}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setValue('cover_image', '', { shouldDirty: true })}
                      className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white hover:bg-black"
                    >
                      Clear Cover
                    </button>
                  </div>
                )}

                <ImageUploader
                  purpose="project"
                  visibility={watchedValues.status === 'published' ? 'public' : 'draft'}
                  multiple={false}
                  label="Drop cover image or click to upload"
                  onUploaded={(assets) => {
                    if (assets[0]) {
                      setValue('cover_image', assets[0].url, { shouldDirty: true })
                    }
                  }}
                />
              </div>

              <div className="border-t border-[hsl(var(--border))] pt-6">
                <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Gallery Images ({watchedValues.images?.length ?? 0})
                </label>
                <Controller
                  control={control}
                  name="images"
                  render={({ field }) => (
                    <ImageGalleryManager
                      images={field.value}
                      coverImage={watchedValues.cover_image}
                      visibility={watchedValues.status === 'published' ? 'public' : 'draft'}
                      onImagesChange={(next) => field.onChange(next)}
                      onSelectCover={(url) =>
                        setValue('cover_image', url, { shouldDirty: true })
                      }
                    />
                  )}
                />
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: METADATA, TOOLS, VISIBILITY & SEO ──────────── */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-5">
              <h2 className="font-display text-xl font-bold">Classification</h2>

              <div>
                <label htmlFor="project-category" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Category
                </label>
                <Select id="project-category" {...register('category_id')}>
                  <option value="">Select category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label htmlFor="project-client" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Client Name
                </label>
                <Input
                  id="project-client"
                  placeholder="Optional client or studio"
                  {...register('client_name')}
                />
              </div>

              <div>
                <label htmlFor="project-date" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Completion Date
                </label>
                <Input id="project-date" type="date" {...register('completed_at')} />
              </div>

              <div>
                <label htmlFor="project-external-url" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  External Project Link
                </label>
                <Input
                  id="project-external-url"
                  type="url"
                  placeholder="https://behance.net/..."
                  {...register('external_url')}
                />
                {errors.external_url && (
                  <p className="mt-1 text-xs text-red-500">{errors.external_url.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="project-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Status
                  </label>
                  <Select id="project-status" {...register('status')}>
                    <option value="draft">Draft (Private)</option>
                    <option value="published">Published (Live)</option>
                  </Select>
                </div>

                <div>
                  <label htmlFor="project-order" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Display Order
                  </label>
                  <Input
                    id="project-order"
                    type="number"
                    min={0}
                    {...register('sort_order', { valueAsNumber: true })}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))]/50 p-3.5">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Star size={16} className="text-accent" />
                  Feature on Homepage
                </span>
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[hsl(var(--accent))]"
                  {...register('featured')}
                />
              </label>
            </div>

            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Tools Used</h2>
              <div className="flex gap-2">
                <Input
                  value={toolInput}
                  onChange={(e) => setToolInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTool(toolInput)
                    }
                  }}
                  placeholder="Add tool (e.g. Figma)"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addTool(toolInput)}
                >
                  <Plus size={15} />
                </Button>
              </div>

              {watchedValues.tools && watchedValues.tools.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {watchedValues.tools.map((tool) => (
                    <span
                      key={tool}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent"
                    >
                      {tool}
                      <button
                        type="button"
                        onClick={() => removeTool(tool)}
                        aria-label={`Remove ${tool}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-1">
                <p className="mb-2 text-[11px] uppercase tracking-wider text-[hsl(var(--muted))]">
                  Quick Add
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedTools
                    .filter((t) => !(watchedValues.tools ?? []).includes(t))
                    .map((tool) => (
                      <button
                        key={tool}
                        type="button"
                        onClick={() => addTool(tool)}
                        className="rounded-full border border-[hsl(var(--border))] px-2.5 py-1 text-[11px] text-[hsl(var(--muted))] hover:border-accent hover:text-accent"
                      >
                        + {tool}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">SEO Metadata</h2>
              <div>
                <label htmlFor="seo-title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  SEO Title
                </label>
                <Input
                  id="seo-title"
                  placeholder="Defaults to project title"
                  {...register('seo_title')}
                />
              </div>
              <div>
                <label htmlFor="seo-desc" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  SEO Description
                </label>
                <Textarea
                  id="seo-desc"
                  rows={3}
                  placeholder="Concise summary for search engines & social previews"
                  {...register('seo_description')}
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* ── LIVE DRAFT PREVIEW MODAL ─────────────────────────────────────── */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Project Preview"
        description="Preview how this project will appear on the public portfolio."
        maxWidthClass="max-w-4xl"
      >
        <div className="max-h-[75vh] space-y-6 overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{selectedCategoryName}</Badge>
            <Badge variant={watchedValues.status === 'published' ? 'success' : 'warning'}>
              {watchedValues.status}
            </Badge>
            {watchedValues.client_name && (
              <span className="text-xs text-[hsl(var(--muted))]">
                Client: {watchedValues.client_name}
              </span>
            )}
          </div>

          <h3 className="font-display text-3xl font-bold">
            {watchedValues.title || 'Untitled Project'}
          </h3>

          {watchedValues.short_desc && (
            <p className="text-base text-[hsl(var(--muted))]">{watchedValues.short_desc}</p>
          )}

          {watchedValues.cover_image && (
            <div className="overflow-hidden rounded-2xl border border-[hsl(var(--border))]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={watchedValues.cover_image}
                alt={watchedValues.title}
                className="max-h-[380px] w-full object-cover"
              />
            </div>
          )}

          {watchedValues.description && (
            <div>
              <h4 className="font-display text-lg font-bold">Overview</h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[hsl(var(--muted))]">
                {watchedValues.description}
              </p>
            </div>
          )}

          {watchedValues.objectives && (
            <div>
              <h4 className="font-display text-lg font-bold">Design Objectives</h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[hsl(var(--muted))]">
                {watchedValues.objectives}
              </p>
            </div>
          )}

          {watchedValues.creative_process && (
            <div>
              <h4 className="font-display text-lg font-bold">Creative Process</h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[hsl(var(--muted))]">
                {watchedValues.creative_process}
              </p>
            </div>
          )}

          {watchedValues.images && watchedValues.images.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {watchedValues.images.map((img, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-[hsl(var(--border))]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt_text || `Preview ${i + 1}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </Dialog>
    </>
  )
}
