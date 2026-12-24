import { configured, visitor } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/** Vercel calls this once a day (see vercel.json) so the free Supabase project sees some activity. */
export async function GET() {
  if (!configured) return Response.json({ ok: false }, { status: 503 })
  const { error } = await visitor().from('profile').select('id').single()
  return Response.json({ ok: !error }, { status: error ? 502 : 200 })
}
