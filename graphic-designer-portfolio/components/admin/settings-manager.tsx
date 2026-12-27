'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { toast } from 'sonner'
import { updateWebsiteSettings } from '@/lib/actions/settings'
import { settingsSchema, type SettingsFormValues } from '@/lib/validations/settings'
import { ImageUploader } from './image-uploader'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import type { WebsiteSettings } from '@/lib/types'

export function SettingsManager({ settings }: { settings: WebsiteSettings | null }) {
  const router = useRouter()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      logo_url: settings?.logo_url ?? '',
      favicon_url: settings?.favicon_url ?? '',
      accent_color: settings?.accent_color ?? '#E85D2A',
      footer_text: settings?.footer_text ?? '',
      meta_title: settings?.meta_title ?? '',
      meta_description: settings?.meta_description ?? '',
    },
  })

  const accentColor = watch('accent_color')
  const logoUrl = watch('logo_url')
  const faviconUrl = watch('favicon_url')

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  const onSubmit = async (values: SettingsFormValues) => {
    const res = await updateWebsiteSettings(values)
    if (!res.success) {
      toast.error(res.error || 'Failed to save website settings.')
      return
    }
    toast.success('Website settings saved and applied.')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 px-5 py-4">
        <p className="text-xs text-[hsl(var(--muted))]">
          {isDirty
            ? 'Unsaved website setting changes.'
            : 'Brand colors, logo, favicon, and SEO defaults are live.'}
        </p>
        <Button type="submit" loading={isSubmitting}>
          <Save size={15} />
          Save Settings
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-5">
          <h2 className="font-display text-xl font-bold">Theme &amp; Footer</h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Accent Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : '#E85D2A'}
                onChange={(e) =>
                  setValue('accent_color', e.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                aria-label="Pick accent color"
                className="h-11 w-14 cursor-pointer rounded-xl border border-[hsl(var(--border))] bg-transparent p-1"
              />
              <Input {...register('accent_color')} className="max-w-[160px] font-mono" />
            </div>
            {errors.accent_color && (
              <p className="mt-1 text-xs text-red-500">{errors.accent_color.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Footer Text
            </label>
            <Textarea rows={3} {...register('footer_text')} />
          </div>

          <div className="border-t border-[hsl(var(--border))] pt-5 space-y-4">
            <h3 className="font-display text-lg font-bold">Global SEO Defaults</h3>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                Default Meta Title
              </label>
              <Input {...register('meta_title')} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                Default Meta Description
              </label>
              <Textarea rows={3} {...register('meta_description')} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Website Logo</h2>
            {logoUrl && (
              <div className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="Website logo" className="h-10 w-auto object-contain" />
                <button
                  type="button"
                  onClick={() => setValue('logo_url', '', { shouldDirty: true })}
                  className="text-xs font-semibold text-red-500 hover:underline"
                >
                  Clear Logo
                </button>
              </div>
            )}
            <ImageUploader
              purpose="logo"
              visibility="public"
              multiple={false}
              label="Upload website logo (PNG, WebP, SVG)"
              onUploaded={(assets) => {
                if (assets[0]) {
                  setValue('logo_url', assets[0].url, { shouldDirty: true })
                }
              }}
            />
          </div>

          <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Website Favicon</h2>
            {faviconUrl && (
              <div className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={faviconUrl} alt="Favicon" className="h-8 w-8 object-contain" />
                <button
                  type="button"
                  onClick={() => setValue('favicon_url', '', { shouldDirty: true })}
                  className="text-xs font-semibold text-red-500 hover:underline"
                >
                  Clear Favicon
                </button>
              </div>
            )}
            <ImageUploader
              purpose="favicon"
              visibility="public"
              multiple={false}
              label="Upload favicon (.ico, .png, .svg)"
              onUploaded={(assets) => {
                if (assets[0]) {
                  setValue('favicon_url', assets[0].url, { shouldDirty: true })
                }
              }}
            />
          </div>
        </div>
      </div>
    </form>
  )
}
