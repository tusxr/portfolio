'use client'
import { useEffect, useRef, useState } from 'react'
import type { Day } from '@/lib/content'
import { Icon } from './ui'

const RANGES: [string, number][] = [['1M', 30], ['3M', 91], ['6M', 182], ['1Y', 365]]
const fmt = (d: string) => new Date(d + 'T00:00Z').toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const commits = (n: number) => `${n} commit${n === 1 ? '' : 's'}`

/** Commit chart: green while active, red across days with no commits. */
export function CommitChart({ days, source }: { days: Day[]; source: string }) {
  const [range, setRange] = useState(0)
  const [hot, setHot] = useState(-1)
  const [W, setW] = useState(740)
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => { const o = new ResizeObserver(([e]) => e.contentRect.width && setW(e.contentRect.width)); o.observe(svg.current!); return () => o.disconnect() }, [])

  const cut = days.slice(-RANGES[range][1]), len = cut.length, right = W - 44
  const peak = cut.reduce((a, d) => (d.n > a.n ? d : a)), max = Math.max(2, Math.ceil(peak.n * 1.15))
  const y = (v: number) => 10 + 190 * (1 - v / max)
  const pts = cut.map((d, i) => ({ ...d, x: +(2 + ((right - 2) * i) / (len - 1)).toFixed(1), y: +y(d.n).toFixed(1) }))
  const last = pts[len - 1], sum = cut.reduce((a, d) => a + d.n, 0)
  let k = days.length - 1, streak = 0
  if (!days[k].n) k--
  while (k >= 0 && days[k].n) { streak++; k-- }
  const path = { up: '', down: '' }
  for (let i = 1; i < len; i++) { const a = pts[i - 1], b = pts[i]; path[b.n || (len > 100 && a.n) ? 'up' : 'down'] += `M${a.x} ${a.y}L${b.x} ${b.y}` }
  const ticks = W < 480 ? 3 : 5, at = hot >= 0 ? pts[hot] : null
  const point = (e: React.PointerEvent) => setHot(Math.max(0, Math.min(len - 1, Math.round((e.clientX - svg.current!.getBoundingClientRect().left - 2) / ((right - 2) / (len - 1))))))
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (d) { e.preventDefault(); setHot(h => (h < 0 ? len - 1 : Math.max(0, Math.min(len - 1, h + d)))) }
  }
  const facts: [string, React.ReactNode, string][] = [
    [`Latest (${fmt(last.date)})`, last.n, last.n === 1 ? 'commit' : 'commits'], [`Peak day (${RANGES[range][0]})`, `${peak.n} (${fmt(peak.date)})`, ''],
    ['Daily avg', (sum / len).toFixed(1), '/ day'], ['Streak', streak, streak === 1 ? 'day' : 'days'],
  ]
  return (
    <>
      <div className="src"><Icon id="git" /><span>Daily Commit Activity</span><span>·</span><span className="mono">{source}</span></div>
      <div className="sum">
        <span className="dis" id="total">{sum.toLocaleString('en')} commits</span>
        <span className="today mono">Latest ({fmt(last.date)}): {commits(last.n)}</span>
        <div className="seg mono" role="group" aria-label="Time range">
          {RANGES.map(([n], i) => <button key={n} type="button" aria-pressed={i === range} onClick={() => { setRange(i); setHot(-1) }}>{n}</button>)}
        </div>
      </div>
      <div className="plot">
        <svg id="chart" ref={svg} tabIndex={0} role="img" aria-label={`${commits(sum)} in this period. Use the left and right arrow keys to read each day.`}
          onPointerMove={point} onPointerDown={point} onPointerLeave={() => setHot(-1)} onBlur={() => setHot(-1)} onKeyDown={keys}>
          <defs><linearGradient id="gu" x2="0" y2="1"><stop stopColor="var(--up)" stopOpacity=".3" /><stop offset="1" stopColor="var(--up)" stopOpacity="0" /></linearGradient></defs>
          {[0, Math.round(max / 2), max].map(v => <g key={v}><line x1="2" x2={right} y1={y(v)} y2={y(v)} stroke="var(--line)" />{(v > 0 || last.n >= max * 0.1) && <text x={right + 8} y={y(v) + 4}>{v}</text>}</g>)}
          <polygon points={`2,200 ${pts.map(p => `${p.x},${p.y}`).join(' ')} ${last.x},200`} fill="url(#gu)" />
          <path d={path.up} stroke="var(--up)" strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d={path.down} stroke="var(--down)" strokeWidth="1.3" strokeLinecap="round" fill="none" />
          {len < 40 && pts.map(p => <circle key={p.date} cx={p.x} cy={p.y} r="1.6" fill={`var(--${p.n ? 'up' : 'down'})`} />)}
          {Array.from({ length: ticks }, (_, i) => { const p = pts[Math.round(((len - 1) * i) / (ticks - 1))]; return <text key={i} x={p.x} y="219" textAnchor={i === 0 ? 'start' : i === ticks - 1 ? 'end' : 'middle'}>{fmt(p.date)}</text> })}
          <circle cx={last.x} cy={last.y} r="3" fill="var(--up)" />
          <rect x={last.x + 4} y={last.y - 8} width="32" height="16" rx="3" fill="#0b7a55" />
          <text x={last.x + 20} y={last.y + 4} textAnchor="middle" style={{ fill: '#fff', fontWeight: 500 }}>{last.n}</text>
          {at && <><path d={`M${at.x} 10V200`} stroke="var(--mut)" strokeDasharray="3 3" /><circle cx={at.x} cy={at.y} r="4" fill={`var(--${at.n ? 'up' : 'down'})`} stroke="var(--bg)" strokeWidth="2" /></>}
        </svg>
        {at && <div id="tip" className="mono" role="status" style={at.x > W * 0.7 ? { right: W - at.x + 10 } : { left: at.x + 10 }}>{fmt(at.date)}: {commits(at.n)}</div>}
      </div>
      <div className="leg mono"><span>Active day (commits &gt; 0)</span><span className="off">Inactive day (0 commits)</span><i>Hover to inspect any day</i></div>
      <dl className="facts">{facts.map(([a, v, u]) => <div key={a}><dt>{a}</dt><dd>{v} <small>{u}</small></dd></div>)}</dl>
    </>
  )
}
