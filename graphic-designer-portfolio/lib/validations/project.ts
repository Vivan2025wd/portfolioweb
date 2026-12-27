import { z } from 'zod'

const safeOptionalUrl = z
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
    { message: 'Must be a valid http(s) URL.' }
  )
  .optional()
  .nullable()

export const projectImageInputSchema = z.object({
  id: z.string().uuid().optional(),
  url: z.string().trim().min(1, 'Image URL is required.'),
  storage_path: z.string().trim().optional().nullable(),
  bucket: z.enum(['portfolio-public', 'portfolio-drafts']).default('portfolio-drafts'),
  alt_text: z.string().trim().max(240).optional().nullable(),
  sort_order: z.number().int().min(0).default(0),
})

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Project title must be at least 2 characters.')
    .max(160, 'Project title must be 160 characters or fewer.'),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters.')
    .max(180, 'Slug must be 180 characters or fewer.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  short_desc: z
    .string()
    .trim()
    .max(320, 'Short description must be 320 characters or fewer.')
    .optional()
    .nullable(),
  description: z
    .string()
    .trim()
    .max(12000, 'Full description is too long.')
    .optional()
    .nullable(),
  objectives: z
    .string()
    .trim()
    .max(6000, 'Design objectives text is too long.')
    .optional()
    .nullable(),
  creative_process: z
    .string()
    .trim()
    .max(8000, 'Creative process text is too long.')
    .optional()
    .nullable(),
  category_id: z.string().uuid('Invalid category selected.').optional().nullable().or(z.literal('')),
  client_name: z.string().trim().max(140).optional().nullable(),
  completed_at: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Use YYYY-MM-DD format.')
    .optional()
    .nullable()
    .or(z.literal('')),
  tools: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  cover_image: z.string().trim().optional().nullable(),
  external_url: safeOptionalUrl,
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  sort_order: z.coerce.number().int().min(0).max(99999).default(0),
  seo_title: z.string().trim().max(120).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  images: z.array(projectImageInputSchema).max(40).default([]),
})

export type ProjectFormValues = z.infer<typeof projectSchema>
export type ProjectImageInput = z.infer<typeof projectImageInputSchema>
