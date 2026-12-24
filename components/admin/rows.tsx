'use client'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { deleteFile, deleteItem, logout, markRead, moveItem, type Result, setPublished } from '@/app/admin/actions'
import type { Table } from '@/lib/schema'
import type { Message } from '@/lib/types'
import { size } from '@/lib/upload'

function useAct() {
  const [busy, go] = useTransition()
  const [error, setError] = useState('')
  const act = (f: () => Promise<Result>) => go(async () => { setError(''); try { const r = await f(); if (!r.ok) setError(r.error) } catch { setError('Could not reach the site. Please try again.') } })
  return { busy, act, alert: error && <p className="bad" role="alert">{error}</p> }
}

export function ItemRows({ table, rows }: { table: Table; rows: { id: number; name: string; published: boolean }[] }) {
  const { busy, act, alert } = useAct()
  return (
    <>
      {alert}
      <ul className="rows" aria-busy={busy}>
        {rows.map((r, i) => (
          <li key={r.id}>
            <Link href={`/admin/${table}/${r.id}`}>{r.name}</Link>
            <span className={r.published ? 'pill on' : 'pill'}>{r.published ? 'Published' : 'Draft'}</span>
            <div className="mini">
              <button className="b" disabled={busy || !i} aria-label={`Move ${r.name} up`} onClick={() => act(() => moveItem(table, r.id, -1))}>↑</button>
              <button className="b" disabled={busy || i === rows.length - 1} aria-label={`Move ${r.name} down`} onClick={() => act(() => moveItem(table, r.id, 1))}>↓</button>
              <button className="b" disabled={busy} aria-label={`${r.published ? 'Unpublish' : 'Publish'} ${r.name}`} onClick={() => act(() => setPublished(table, r.id, !r.published))}>{r.published ? 'Unpublish' : 'Publish'}</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export function MessageRows({ rows }: { rows: Message[] }) {
  const { busy, act, alert } = useAct()
  return (
    <>
      {alert}
      <ul className="mail" aria-busy={busy}>
        {rows.map(m => (
          <li key={m.id} className={m.read ? 'old' : ''}>
            <div><b>{m.name}</b> <a href={`mailto:${encodeURIComponent(m.email).replace('%40', '@')}`}>{m.email}</a> <time dateTime={m.created_at} suppressHydrationWarning>{new Date(m.created_at).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}</time></div>
            <p>{m.body}</p>
            <div className="mini">
              <button className="b" disabled={busy} onClick={() => act(() => markRead(m.id, !m.read))}>{m.read ? 'Mark as unread' : 'Mark as read'}</button>
              <button className="b del" disabled={busy} onClick={() => confirm(`Delete the message from ${m.name}? This cannot be undone.`) && act(() => deleteItem('messages', m.id))}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export type Stored = { name: string; url: string; type: string; bytes: number; used: boolean }
export function FileRows({ rows }: { rows: Stored[] }) {
  const { busy, act, alert } = useAct()
  return (
    <>
      {alert}
      <ul className="files" aria-busy={busy}>
        {rows.map(f => (
          <li key={f.name}>
            <a href={f.url} target="_blank" rel="noopener">{f.type.startsWith('image/') ? <img src={f.url} alt="" loading="lazy" /> : f.type.startsWith('video/') ? <video src={f.url + '#t=0.1'} muted preload="metadata" /> : <span className="ph">PDF</span>}<span>{f.name}</span></a>
            <p className="help">{size(f.bytes)} · {f.used ? 'In use' : 'Not used'}</p>
            <button className="b del" disabled={busy || f.used} onClick={() => confirm(`Delete ${f.name}? This cannot be undone.`) && act(() => deleteFile(f.name))}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  )
}

export const SignOut = () => <button type="button" className="b" onClick={() => logout()}>Sign out</button>
