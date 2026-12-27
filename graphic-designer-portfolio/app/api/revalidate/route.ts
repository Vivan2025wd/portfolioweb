import { NextResponse, type NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getVerifiedAdmin } from '@/lib/auth/admin'

export async function POST(request: NextRequest) {
  const admin = await getVerifiedAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const paths: string[] = Array.isArray(body?.paths)
    ? body.paths.filter((p: unknown): p is string => typeof p === 'string' && p.startsWith('/'))
    : ['/', '/projects', '/about', '/services', '/contact']

  for (const path of paths) {
    revalidatePath(path)
  }
  revalidatePath('/sitemap.xml')

  return NextResponse.json({ revalidated: true, paths })
}
