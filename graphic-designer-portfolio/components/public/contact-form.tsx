'use client'

import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { contactSchema, type ContactFormValues } from '@/lib/validations/contact'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false)
  const startedAtRef = useRef<number>(Date.now())

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website_hp: '',
    },
  })

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          started_at: startedAtRef.current,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'Could not send message. Please try again.')
        return
      }

      toast.success(data.message || 'Message sent successfully.')
      setSubmitted(true)
      reset()
      startedAtRef.current = Date.now()
    } catch {
      toast.error('Network error while sending message.')
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
          <CheckCircle2 size={24} />
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold">Inquiry Received</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[hsl(var(--muted))]">
          Thank you for reaching out. Your project brief has been saved and I will respond shortly.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Anti-spam honeypot hidden from assistive tech and human visitors */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_hp">Website</label>
        <input
          id="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website_hp')}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
            Your Name *
          </label>
          <Input
            id="contact-name"
            placeholder="Alex Rivera"
            {...register('name')}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
            Email Address *
          </label>
          <Input
            id="contact-email"
            type="email"
            placeholder="you@studio.com"
            {...register('email')}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
          Project Type / Subject
        </label>
        <Input
          id="contact-subject"
          placeholder="Brand identity, packaging, poster series..."
          {...register('subject')}
          aria-invalid={Boolean(errors.subject)}
        />
        {errors.subject && (
          <p className="mt-1.5 text-xs text-red-500">{errors.subject.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
          Project Details *
        </label>
        <Textarea
          id="contact-message"
          rows={5}
          placeholder="Tell me about your brand, timeline, deliverables, and goals..."
          {...register('message')}
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-500">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
        <Send size={15} />
        Send Inquiry
      </Button>
    </form>
  )
}
