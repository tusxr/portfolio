import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
export const configured = Boolean(SUPABASE_URL && SUPABASE_KEY)
export const BUCKET = 'media'

/** A visitor's view: the database only returns published content. */
export const visitor = () =>
  createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })

/** Acts as whoever is signed in. The session cookie cannot be read by scripts in the page. */
export async function signedIn() {
  const jar = await cookies()
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: all => {
        // Pages cannot set cookies, only actions can. proxy.ts refreshes the session for pages.
        try { for (const { name, value, options } of all) jar.set(name, value, { ...options, ...COOKIE }) } catch {}
      },
    },
  })
}
export const COOKIE = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' } as const

/** Every admin page and action starts here. The database checks again on each query. */
export const requireAdmin = cache(async () => {
  if (!configured) redirect('/admin/login')
  const db = await signedIn()
  const { data } = await db.auth.getUser()
  if (!data.user) redirect('/admin/login')
  const { data: ok } = await db.rpc('is_admin')
  if (!ok) redirect('/admin/login?denied=1')
  return db
})
