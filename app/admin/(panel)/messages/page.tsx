import { MessageRows } from '@/components/admin/rows'
import { requireAdmin } from '@/lib/supabase'

export default async function Messages() {
  const db = await requireAdmin()
  const { data, error } = await db.from('messages').select('*').order('created_at', { ascending: false }).limit(200)
  if (error) throw new Error('Could not load messages.')
  return <><h1 className="plain">Messages</h1>{data.length ? <MessageRows rows={data} /> : <p className="intro">No messages yet. They arrive here when someone uses your contact form.</p>}</>
}
