'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { deleteItem, type Result, saveItem, saveProfile } from '@/app/admin/actions'
import type { Errors, Field, Table } from '@/lib/schema'
import { FieldInput } from './fields'

type Props = { fields: Field[]; start: Record<string, any>; table?: Table; id?: number | null; one?: string; published?: boolean; fresh?: boolean }

const saved = (live: boolean) => (live ? 'Published. Your site is updated.' : 'Saved as a draft. Visitors cannot see it.')

/** One form for everything. Without a table it edits the profile. */
export function Editor({ fields, start, table, id = null, one, published = false, fresh = false }: Props) {
  const [data, setData] = useState(start)
  const [live, setLive] = useState(published)
  const [errors, setErrors] = useState<Errors>({})
  const [note, setNote] = useState<{ bad?: boolean; text: string } | null>(fresh ? { text: saved(published) } : null)
  const [dirty, setDirty] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [busy, go] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!dirty) return
    const stop = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', stop)
    return () => removeEventListener('beforeunload', stop)
  }, [dirty])

  const save = (publish: boolean) => go(async () => {
    setNote(null)
    let r: Result
    try { r = table ? await saveItem(table, id, data, publish) : await saveProfile(data) } catch { r = { ok: false, error: 'Could not reach the site. Check your connection and try again.' } }
    if (!r.ok) {
      setErrors(r.errors ?? {}); setNote({ bad: true, text: r.error })
      requestAnimationFrame(() => (form.current?.querySelector('[aria-invalid=true], .wrong input') as HTMLElement | null)?.focus())
      return
    }
    setErrors({}); setDirty(false); setLive(publish)
    setNote({ text: !table ? 'Saved. Your site is updated.' : saved(publish) })
    if (table && id === null) router.replace(`/admin/${table}/${r.id}?saved=1`)
    else router.refresh()
  })
  const remove = () => {
    if (!confirm(`Delete this ${one}? This cannot be undone.`)) return
    go(async () => { const r = await deleteItem(table!, id!); if (r.ok) { setDirty(false); router.replace(`/admin/${table}`) } else setNote({ bad: true, text: r.error }) })
  }
  const off = busy || uploads > 0
  return (
    <form ref={form} className="edit" onSubmit={e => { e.preventDefault(); save(table ? live : true) }}>
      {fields.map(f => (
        <FieldInput key={f.key} f={f} value={data[f.key]} error={errors[f.key]} busy={n => setUploads(u => u + n)}
          set={v => { setData(d => ({ ...d, [f.key]: v })); setDirty(true); setNote(null) }} />
      ))}
      <div className="bar">
        {!table ? <button type="submit" className="b go" disabled={off}>Save</button> : live
          ? <><button type="submit" className="b go" disabled={off}>Save changes</button><button type="button" className="b" disabled={off} onClick={() => save(false)}>Unpublish</button></>
          : <><button type="button" className="b go" disabled={off} onClick={() => save(true)}>Publish</button><button type="submit" className="b" disabled={off}>Save draft</button></>}
        {id !== null && <button type="button" className="b del" disabled={off} onClick={remove}>Delete</button>}
        <p role="status" className={note?.bad ? 'bad' : ''}>{busy ? 'Saving…' : uploads ? 'Wait for the upload to finish.' : note?.text ?? (dirty ? 'Not saved yet.' : '')}</p>
      </div>
    </form>
  )
}
