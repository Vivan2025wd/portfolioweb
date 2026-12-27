import { z } from 'zod'

export const settingsSchema = z.object({
  logo_url: z.string().trim().optional().nullable(),
  favicon_url: z.string().trim().optional().nullable(),
  accent_color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Accent color must be a valid 6-digit hex color (e.g. #E85D2A).')
    .default('#E85D2A'),
  footer_text: z.string().trim().max(500).optional().nullable(),
  meta_title: z.string().trim().max(120).optional().nullable(),
  meta_description: z.string().trim().max(320).optional().nullable(),
})

export type SettingsFormValues = z.infer<typeof settingsSchema>
