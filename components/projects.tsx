'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { Project } from '@/lib/types'
import { Bold, Icon } from './ui'

export const Flow = ({ p }: { p: Project }) => p.flow.length > 0 && (
  <ol className="flow mono" style={{ gridTemplateColumns: `repeat(${p.flow.length},minmax(0,1fr))` }}>
    {p.flow.map((s, i) => <li key={i}><span>{s.k || '\u00a0'}</span>{s.v}</li>)}
  </ol>
)

/** The numbered list on the left and the chosen project on the right. */
export function ProjectPicker({ projects }: { projects: Project[] }) {
  const [n, set] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const p = projects[n] ?? projects[0]
  const keys = (e: React.KeyboardEvent) => {
    const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key]
    if (!d) return
    e.preventDefault()
    const k = (n + d + projects.length) % projects.length
    set(k); (list.current!.children[k] as HTMLElement).focus()
  }
  return (
    <div className="proj">
      <div className="pick" role="tablist" aria-label="Projects" aria-orientation="vertical" ref={list} onKeyDown={keys}>
        {projects.map((x, i) => (
          <button key={x.id} type="button" role="tab" id={`p${i}`} aria-controls="panel" aria-selected={i === n} tabIndex={i === n ? 0 : -1} onClick={() => set(i)}>
            <span className="n mono">{String(i + 1).padStart(2, '0')}</span><span className="dis">{x.title}</span><span className="k mono">{x.category}</span><Icon id="out" />
          </button>
        ))}
      </div>
      <div id="panel" role="tabpanel" tabIndex={0} aria-labelledby={`p${n}`}>
        <div className="top"><h3>{p.title}</h3><span className="mono">{p.label}</span></div>
        <Flow p={p} />
        <ul className="dash">{(p.points.length ? p.points.slice(0, 4) : [p.summary]).filter(Boolean).map(t => <li key={t}><Bold>{t}</Bold></li>)}</ul>
        <div className="foot">
          <div className="mono">{p.tech.map(t => <span key={t}>{t}</span>)}</div>
          <div className="act mono">
            {p.source_url && <a href={p.source_url} target="_blank" rel="noopener">Source<Icon id="out" /></a>}
            <Link className="go" href={`/projects/${p.slug}`}>View Project<Icon id="out" /></Link>
          </div>
        </div>
      </div>
    </div>
  )
}
