import 'server-only'
import { cache } from 'react'
import { SAMPLE } from './sample'
import { configured, visitor } from './supabase'
import type { Profile, Site } from './types'

/**
 * Everything the public pages show. If the database cannot be reached this throws on purpose:
 * Next.js then keeps serving the last good copy of the page instead of an empty one.
 */
export const getSite = cache(async (): Promise<Site> => {
  if (!configured) return SAMPLE
  const db = visitor()
  const list = async (table: string) => {
    const { data, error } = await db.from(table).select('*').order('position').order('id')
    if (error) throw new Error(`Could not load ${table}: ${error.message}`)
    return data as any[]
  }
  const [profile, socials, skills, experience, courses, projects] = await Promise.all(
    ['profile', 'socials', 'skills', 'experience', 'courses', 'projects'].map(t => t === 'profile'
      ? db.from('profile').select('*').single().then(({ data, error }) => { if (error) throw new Error(`Could not load profile: ${error.message}`); return data as any })
      : list(t)))
  return { sample: false, profile: profile as Profile, socials, skills, experience, courses, projects }
})

export const siteUrl = () => {
  const own = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  return new URL(own || 'http://localhost:3000')
}

export type Day = { date: string; n: number }

/** The last 365 days of public commits, or null when GitHub's data is not available. */
export async function getCommits(user: string): Promise<Day[] | null> {
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) })
    if (!r.ok) return null
    const today = new Date().toISOString().slice(0, 10)
    const all = ((await r.json()).contributions as { date: string; count: number }[]).filter(d => d.date <= today).map(d => ({ date: d.date, n: d.count }))
    return all.length >= 30 ? all.slice(-365) : null
  } catch {
    return null
  }
}

/** Made-up numbers for the sample page only. */
export function sampleCommits(): Day[] {
  let s = 4242
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 365 }, (_, i) => {
    const d = new Date(Date.now() - (364 - i) * 864e5)
    const wave = 0.55 + 0.45 * Math.sin(i / 23) + 0.3 * Math.sin(i / 7)
    return { date: d.toISOString().slice(0, 10), n: r() < 0.2 ? 0 : Math.max(0, Math.round((r() * 7 + 1) * (d.getUTCDay() % 6 ? 1 : 0.45) * Math.max(0.25, wave))) }
  })
}
