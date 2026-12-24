import { Editor } from '@/components/admin/editor'
import { PROFILE_FIELDS } from '@/lib/schema'
import { requireAdmin } from '@/lib/supabase'

export default async function Profile() {
  const db = await requireAdmin()
  const { data, error } = await db.from('profile').select('*').maybeSingle()
  if (error) throw new Error('Could not load the profile.')
  return <><h1 className="plain">Profile</h1><Editor fields={PROFILE_FIELDS} start={data ?? { name: 'Tusar Manna', show_contact: true }} /></>
}
