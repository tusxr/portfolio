import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ItemRows } from '@/components/admin/rows'
import { COLLECTIONS, isTable } from '@/lib/schema'
import { requireAdmin } from '@/lib/supabase'

export default async function List({ params }: { params: Promise<{ table: string }> }) {
  const { table } = await params
  if (!isTable(table)) notFound()
  const c = COLLECTIONS[table]
  const db = await requireAdmin()
  const { data, error } = await db.from(table).select('*').order('position').order('id')
  if (error) throw new Error(`Could not load ${table}.`)
  return (
    <>
      <div className="head"><h1 className="plain">{c.title}</h1><Link className="b go" href={`/admin/${table}/new`}>Add {c.one}</Link></div>
      {data.length ? <ItemRows table={table} rows={data.map(r => ({ id: r.id, name: r[c.name], published: r.published }))} />
        : <p className="intro">Nothing here yet. This section stays hidden on your site until you publish something.</p>}
    </>
  )
}
