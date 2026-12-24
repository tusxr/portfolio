'use server'
import { configured, visitor } from '@/lib/supabase'

type State = { ok?: boolean; error?: string; values?: { name: string; email: string; body: string } } | null

export async function sendMessage(_: State, form: FormData): Promise<State> {
  const get = (k: string) => String(form.get(k) ?? '').trim()
  const values = { name: get('name'), email: get('email'), body: get('body') }
  if (get('website')) return { ok: true } // only bots fill in the hidden field
  if (!values.name || values.name.length > 100) return { error: 'Please enter your name.', values }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 200) return { error: 'Please enter a valid email address.', values }
  if (!values.body || values.body.length > 4000) return { error: 'Please write a message of up to 4,000 characters.', values }
  if (!configured) return { error: 'This form starts working once Supabase is connected.', values }
  const { error } = await visitor().from('messages').insert(values)
  if (error) return { error: error.code === 'P0429' ? 'Too many messages right now. Please try again in an hour.' : 'Your message could not be sent. Please try again.', values }
  return { ok: true }
}
