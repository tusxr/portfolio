import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Editor } from '@/components/admin/editor'
import { COLLECTIONS, fieldsOf, isTable } from '@/lib/schema'
import { requireAdmin } from '@/lib/supabase'

export default async function Edit({ params, searchParams }: { params: Promise<{ table: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { table, id } = await params
  if (!isTable(table) || !/^(new|\d{1,15})$/.test(id)) notFound()
  const c = COLLECTIONS[table]
  const db = await requireAdmin()
  const { data } = id === 'new' ? { data: null } : await db.from(table).select('*').eq('id', Number(id)).maybeSingle()
  if (id !== 'new' && !data) notFound()
  return (
    <>
      <Link className="up" href={`/admin/${table}`}>← {c.title}</Link>
      <div className="head"><h1 className="plain">{data ? data[c.name] : `New ${c.one}`}</h1>{table === 'projects' && data?.published && <a className="b" href={`/projects/${data.slug}`} target="_blank">View page</a>}</div>
      <Editor key={id} fields={fieldsOf(table)} start={data ?? {}} table={table} id={data?.id ?? null} one={c.one} published={data?.published} fresh={!!(await searchParams).saved} />
    </>
  )
}
