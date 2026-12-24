import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/** Keeps the admin session fresh and sends signed-out visitors to the login page. */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return NextResponse.next()
  let response = NextResponse.next({ request })
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all, headers) => {
        for (const { name, value } of all) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of all)
          response.cookies.set(name, value, { ...options, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
        for (const [k, v] of Object.entries(headers)) response.headers.set(k, v)
      },
    },
  })
  const { data } = await db.auth.getUser()
  if (!data.user && request.nextUrl.pathname !== '/admin/login') return NextResponse.redirect(new URL('/admin/login', request.url))
  return response
}

export const config = { matcher: '/admin/:path*' }
