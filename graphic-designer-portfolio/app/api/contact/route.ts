import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { contactSchema } from '@/lib/validations/contact'
import { checkRateLimit, hashIdentifier } from '@/lib/utils/rate-limit'
import { sanitizePlainText } from '@/lib/utils/sanitize'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
    }

    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Validation failed.' },
        { status: 400 }
      )
    }

    // 1. Honeypot check: bots filling hidden fields get a silent 200 or 400
    if (parsed.data.website_hp && parsed.data.website_hp.length > 0) {
      return NextResponse.json({ error: 'Submission rejected.' }, { status: 400 })
    }

    // 2. Minimum interaction time check (< 1.5s likely automated spam)
    if (
      typeof parsed.data.started_at === 'number' &&
      Date.now() - parsed.data.started_at < 1500
    ) {
      return NextResponse.json(
        { error: 'Please take a moment before submitting the form.' },
        { status: 429 }
      )
    }

    // 3. IP-based rate limiting (in-memory + DB check)
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    const realIp = request.headers.get('x-real-ip')?.trim()
    const ipHash = hashIdentifier(forwarded || realIp || 'unknown')

    const rl = checkRateLimit(`contact:${ipHash}`, 5, 15 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'You have sent several messages recently. Please try again in 15 minutes.' },
        { status: 429 }
      )
    }

    const admin = createAdminClient()

    // Persistent DB rate limit check (max 5 messages per IP hash in last 30 mins)
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString()
    const { count } = await admin
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', thirtyMinsAgo)

    if ((count ?? 0) >= 5) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    const { error } = await admin.from('contact_messages').insert({
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email.trim().toLowerCase(),
      subject: parsed.data.subject ? sanitizePlainText(parsed.data.subject) : null,
      message: sanitizePlainText(parsed.data.message),
      read: false,
      ip_hash: ipHash,
    })

    if (error) {
      return NextResponse.json(
        { error: 'Unable to save your message right now. Please try again.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { ok: true, message: 'Thank you for reaching out. Your inquiry has been received.' },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Unexpected server error.' }, { status: 500 })
  }
}
