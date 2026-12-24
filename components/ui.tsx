import Link from 'next/link'
import { Fragment } from 'react'
import { isStroked } from '@/lib/icons'
import type { Entry } from '@/lib/types'

export function Icon({ id, className = '' }: { id: string; className?: string }) {
  return <svg className={`i${isStroked(id) ? '' : ' f'} ${className}`} viewBox="0 0 24 24" aria-hidden="true"><use href={`/icons.svg#s-${id}`} /></svg>
}

/** Turns **words** into bold. */
export function Bold({ children }: { children: string }) {
  return children.split(/\*\*(.+?)\*\*/g).map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : <Fragment key={i}>{s}</Fragment>))
}

export const Strip = ({ children }: { children: React.ReactNode }) => <div className="strip"><h2>{children}</h2></div>

export const ViewAll = ({ href }: { href: string }) => <div className="all"><Link className="key big" href={href}>View All<Icon id="out" /></Link></div>

export const Tags = ({ list }: { list: string[] }) => <div className="tags">{list.map(t => <span key={t}>{t}</span>)}</div>

export function Entries({ list }: { list: Entry[] }) {
  return list.map(e => (
    <details className="job" open key={e.id}>
      <summary>
        <span className="logo" aria-hidden="true">{e.logo_url ? <img src={e.logo_url} alt="" loading="lazy" /> : e.org.slice(0, 2)}</span>
        <div>
          <h3>{e.org}</h3>
          <div className="sub">{e.role}{e.role && e.tag && ' · '}{e.tag && <b>{e.tag}</b>}</div>
        </div>
        <div className="when mono">{e.period}{e.period && e.place && <br />}{e.place}</div>
        <Icon id="down" className="v" />
      </summary>
      {(e.points.length > 0 || e.skills.length > 0 || e.url) && <div className="in">
        <ul>{e.points.map(p => <li key={p}><Bold>{p}</Bold></li>)}</ul>
        {e.skills.length > 0 && <><p className="lab">Skills &amp; Technologies</p><Tags list={e.skills} /></>}
        {e.url && <p className="more"><a href={e.url} target="_blank" rel="noopener">Open link<Icon id="out" /></a></p>}
      </div>}
    </details>
  ))
}

export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="sub-page">
      <div className="col"><Link className="back" href="/"><Icon id="back" />Home</Link></div>
      <div className="strip"><h1 className="plain">{title}</h1></div>
      <div className="col">{children}</div>
    </main>
  )
}
