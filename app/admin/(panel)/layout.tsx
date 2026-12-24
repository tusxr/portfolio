import { Menu } from '@/components/admin/menu'
import { SignOut } from '@/components/admin/rows'
import { ThemeButton } from '@/components/live'
import { COLLECTIONS } from '@/lib/schema'
import { requireAdmin } from '@/lib/supabase'

export default async function Panel({ children }: { children: React.ReactNode }) {
  const db = await requireAdmin()
  const { count } = await db.from('messages').select('id', { count: 'exact', head: true }).eq('read', false)
  return (
    <div className="panel">
      <aside>
        <Menu items={[
          { href: '/admin', name: 'Overview' }, { href: '/admin/profile', name: 'Profile' },
          ...Object.entries(COLLECTIONS).map(([k, c]) => ({ href: `/admin/${k}`, name: c.title })),
          { href: '/admin/messages', name: 'Messages', count: count ?? 0 }, { href: '/admin/files', name: 'Files' },
        ]} />
        <div className="end"><a className="b" href="/" target="_blank">View site</a><SignOut /><ThemeButton className="b" /></div>
      </aside>
      <main>{children}</main>
    </div>
  )
}
