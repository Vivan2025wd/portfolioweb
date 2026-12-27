import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

function isConfiguredAdminId(userId: string): boolean {
  const configured = process.env.ADMIN_USER_ID?.trim()
  if (!configured || configured === '00000000-0000-0000-0000-000000000000') {
    return true
  }
  return userId === configured
}

function redirectWithCookies(
  url: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(url)
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie)
  })
  return redirectResponse
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/')
  const isAdminRoot = path === '/admin' || path === '/admin/'
  const isLoginRoute = path === '/admin/login'

  if (!isAdminRoute) {
    return supabaseResponse
  }

  // Unauthenticated visitor hitting any protected /admin/* route -> /admin/login
  if (!isLoginRoute && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin/login'
    if (!isAdminRoot) {
      url.searchParams.set('redirect', path)
    }
    return redirectWithCookies(url, supabaseResponse)
  }

  // Authenticated user hitting /admin/* -> verify single-owner admin authorization
  if (user) {
    let authorized = isConfiguredAdminId(user.id)

    if (authorized) {
      const { data: adminRow } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      authorized = Boolean(adminRow)
    }

    if (!authorized) {
      await supabase.auth.signOut()
      if (!isLoginRoute) {
        const url = request.nextUrl.clone()
        url.pathname = '/admin/login'
        url.searchParams.set('error', 'unauthorized')
        return redirectWithCookies(url, supabaseResponse)
      }
      return supabaseResponse
    }

    // Authorized admin visiting /admin or /admin/login -> forward to dashboard
    if (isLoginRoute || isAdminRoot) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/dashboard'
      url.searchParams.delete('redirect')
      url.searchParams.delete('error')
      return redirectWithCookies(url, supabaseResponse)
    }
  }

  return supabaseResponse
}
