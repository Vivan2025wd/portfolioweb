import { z } from 'zod'

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      try {
        const u = new URL(val)
        return u.protocol === 'http:' || u.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Please enter a valid URL starting with http:// or https://.' }
  )
  .optional()
  .or(z.literal(''))

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  title: z.string().trim().min(2, 'Professional title is required.').max(140),
  hero_intro: z.string().trim().max(500).optional().nullable(),
  bio: z.string().trim().max(6000).optional().nullable(),
  philosophy: z.string().trim().max(3000).optional().nullable(),
  years_experience: z.coerce.number().int().min(0).max(80).default(0),
  availability: z.string().trim().max(120).optional().nullable(),
  profile_image: z.string().trim().optional().nullable(),
  resume_url: z.string().trim().optional().nullable(),
  email: z
    .string()
    .trim()
    .email('Enter a valid public contact email.')
    .max(160)
    .optional()
    .or(z.literal(''))
    .nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  whatsapp: z.string().trim().max(40).optional().nullable(),
  social_links: z
    .object({
      instagram: optionalUrl,
      dribbble: optionalUrl,
      behance: optionalUrl,
      linkedin: optionalUrl,
      twitter: optionalUrl,
      website: optionalUrl,
    })
    .default({}),
})

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(80),
  kind: z.enum(['skill', 'tool']),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
})

export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Service title is required.').max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  icon: z.string().trim().max(60).optional().nullable(),
  starting_price: z.union([z.coerce.number().min(0).max(1000000), z.literal(''), z.null()]).optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
})

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(80),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
export type SkillFormValues = z.infer<typeof skillSchema>
export type ServiceFormValues = z.infer<typeof serviceSchema>
export type CategoryFormValues = z.infer<typeof categorySchema>
