'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FileText, Plus, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { addSkillOrTool, deleteSkillOrTool, updateProfile } from '@/lib/actions/profile'
import { profileSchema, type ProfileFormValues } from '@/lib/validations/profile'
import { ImageUploader } from './image-uploader'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import type { DesignerProfile, Skill, SocialLinks } from '@/lib/types'

export function ProfileManager({
  profile,
  skills,
}: {
  profile: DesignerProfile | null
  skills: Skill[]
}) {
  const router = useRouter()
  const socials = (profile?.social_links ?? {}) as SocialLinks

  const [newSkill, setNewSkill] = useState('')
  const [newTool, setNewTool] = useState('')
  const [addingSkill, setAddingSkill] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name ?? 'Studio Designer',
      title: profile?.title ?? 'Visual & Brand Identity Designer',
      hero_intro: profile?.hero_intro ?? '',
      bio: profile?.bio ?? '',
      philosophy: profile?.philosophy ?? '',
      years_experience: profile?.years_experience ?? 0,
      availability: profile?.availability ?? 'Available for select projects',
      profile_image: profile?.profile_image ?? '',
      resume_url: profile?.resume_url ?? '',
      email: profile?.email ?? '',
      phone: profile?.phone ?? '',
      whatsapp: profile?.whatsapp ?? '',
      social_links: {
        instagram: socials.instagram ?? '',
        dribbble: socials.dribbble ?? '',
        behance: socials.behance ?? '',
        linkedin: socials.linkedin ?? '',
        twitter: socials.twitter ?? '',
        website: socials.website ?? '',
      },
    },
  })

  const profileImage = watch('profile_image')
  const resumeUrl = watch('resume_url')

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

  const onSubmit = async (values: ProfileFormValues) => {
    const res = await updateProfile(values)
    if (!res.success) {
      toast.error(res.error || 'Failed to save profile.')
      return
    }
    toast.success('Profile updated and published.')
    router.refresh()
  }

  const handleAddSkill = async (kind: 'skill' | 'tool') => {
    const raw = kind === 'skill' ? newSkill : newTool
    const clean = raw.trim()
    if (!clean) return
    setAddingSkill(true)
    const res = await addSkillOrTool({
      name: clean,
      kind,
      sort_order: skills.filter((s) => s.kind === kind).length + 1,
    })
    setAddingSkill(false)
    if (!res.success) {
      toast.error(res.error || 'Failed to add item.')
      return
    }
    if (kind === 'skill') setNewSkill('')
    else setNewTool('')
    toast.success(kind === 'skill' ? 'Skill added.' : 'Tool added.')
    router.refresh()
  }

  const handleDeleteSkill = async (id: string) => {
    const res = await deleteSkillOrTool(id)
    if (!res.success) {
      toast.error(res.error || 'Failed to remove item.')
      return
    }
    router.refresh()
  }

  const skillItems = skills.filter((s) => s.kind === 'skill')
  const toolItems = skills.filter((s) => s.kind === 'tool')

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 px-5 py-4">
          <p className="text-xs text-[hsl(var(--muted))]">
            {isDirty
              ? 'You have unsaved profile changes.'
              : 'All profile details are synced with the public website.'}
          </p>
          <Button type="submit" loading={isSubmitting}>
            <Save size={15} />
            Save Profile
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-5">
              <h2 className="font-display text-xl font-bold">Identity &amp; Hero Content</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Designer Name *
                  </label>
                  <Input {...register('name')} />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Professional Title *
                  </label>
                  <Input {...register('title')} />
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Hero Introduction
                </label>
                <Textarea rows={3} {...register('hero_intro')} />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Biography (About Page)
                </label>
                <Textarea rows={5} {...register('bio')} />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                  Design Philosophy
                </label>
                <Textarea rows={3} {...register('philosophy')} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Years of Experience
                  </label>
                  <Input
                    type="number"
                    min={0}
                    {...register('years_experience', { valueAsNumber: true })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Availability Status
                  </label>
                  <Input
                    placeholder="Available for select projects"
                    {...register('availability')}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold">Public Contact &amp; Socials</h2>
                <p className="mt-1 text-xs text-[hsl(var(--muted))]">
                  Public email is independent of your administrator login email.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Public Email
                  </label>
                  <Input type="email" {...register('email')} />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    Phone
                  </label>
                  <Input {...register('phone')} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                    WhatsApp Number
                  </label>
                  <Input placeholder="+15550192834" {...register('whatsapp')} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(['instagram', 'dribbble', 'behance', 'linkedin', 'twitter', 'website'] as const).map(
                  (platform) => (
                    <div key={platform}>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                        {platform}
                      </label>
                      <Input
                        type="url"
                        placeholder={`https://${platform}.com/...`}
                        {...register(`social_links.${platform}`)}
                      />
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Profile Photograph</h2>
              {profileImage && (
                <div className="relative aspect-[4/5] max-w-xs overflow-hidden rounded-2xl border border-[hsl(var(--border))]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profileImage}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setValue('profile_image', '', { shouldDirty: true })}
                    className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Remove
                  </button>
                </div>
              )}

              <ImageUploader
                purpose="profile"
                visibility="public"
                multiple={false}
                label="Upload profile photograph"
                onUploaded={(assets) => {
                  if (assets[0]) {
                    setValue('profile_image', assets[0].url, { shouldDirty: true })
                  }
                }}
              />
            </div>

            <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">CV / Résumé (PDF)</h2>
              {resumeUrl && (
                <div className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 py-3 text-xs">
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold text-accent hover:underline"
                  >
                    <FileText size={15} />
                    View Uploaded Résumé
                  </a>
                  <button
                    type="button"
                    onClick={() => setValue('resume_url', '', { shouldDirty: true })}
                    className="text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
              <ImageUploader
                purpose="resume"
                visibility="public"
                multiple={false}
                label="Upload PDF Résumé / CV"
                hint="PDF document up to 10 MB."
                onUploaded={(assets) => {
                  if (assets[0]) {
                    setValue('resume_url', assets[0].url, { shouldDirty: true })
                  }
                }}
              />
            </div>
          </div>
        </div>
      </form>

      {/* ── SKILLS & TOOLS MANAGEMENT ────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Skills &amp; Expertise</h2>
          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void handleAddSkill('skill')
                }
              }}
              placeholder="e.g. Brand Strategy"
            />
            <Button
              type="button"
              disabled={addingSkill}
              onClick={() => void handleAddSkill('skill')}
            >
              <Plus size={15} />
            </Button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {skillItems.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3.5 py-1.5 text-xs font-medium"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => void handleDeleteSkill(item.id)}
                  aria-label={`Delete ${item.name}`}
                  className="text-[hsl(var(--muted))] hover:text-red-500"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40 p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Software &amp; Tools</h2>
          <div className="flex gap-2">
            <Input
              value={newTool}
              onChange={(e) => setNewTool(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void handleAddSkill('tool')
                }
              }}
              placeholder="e.g. Adobe Illustrator"
            />
            <Button
              type="button"
              disabled={addingSkill}
              onClick={() => void handleAddSkill('tool')}
            >
              <Plus size={15} />
            </Button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {toolItems.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3.5 py-1.5 text-xs font-medium"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => void handleDeleteSkill(item.id)}
                  aria-label={`Delete ${item.name}`}
                  className="text-[hsl(var(--muted))] hover:text-red-500"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
