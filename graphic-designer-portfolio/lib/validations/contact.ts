import { z } from 'zod'

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email address is too long.'),
  subject: z
    .string()
    .trim()
    .max(180, 'Subject must be 180 characters or fewer.')
    .optional()
    .or(z.literal('')),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a bit more detail (at least 10 characters).')
    .max(5000, 'Message must be 5,000 characters or fewer.'),
  // Anti-spam honeypot field — must remain empty
  website_hp: z.string().max(0).optional().or(z.literal('')),
  // Timestamp when the form was rendered (for bot speed check)
  started_at: z.number().optional(),
})

export type ContactFormValues = z.infer<typeof contactSchema>
