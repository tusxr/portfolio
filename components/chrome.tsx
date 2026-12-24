'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { flipTheme, ThemeButton } from './live'
import { Icon } from './ui'

type Props = { projects: { title: string; slug: string }[]; socials: { label: string; icon: string; url: string }[]; sections: Record<string, boolean> }

const PARTS = [['home', 'Home', 'home'], ['work', 'Experience', 'bag'], ['courses', 'Courses', 'cap'], ['projects', 'Projects', 'fold'], ['activity', 'GitHub', 'git'], ['contact', 'Contact', 'mail']]

/** Everything that floats over the page: side dock, search menu and the cat. */
export function Chrome({ projects, socials, sections }: Props) {
  const home = usePathname() === '/'
  const parts = PARTS.filter(([id]) => id === 'home' || sections[id])
  const [now, setNow] = useState('home')
  const [lone, setLone] = useState(true)
  const [cat, setCat] = useState(false)
  useEffect(() => setCat(!matchMedia('(hover:none)').matches), [])

  useEffect(() => {
    const mark = () => {
      let k = home ? 'home' : ''
      for (const [id] of PARTS) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.5) k = id }
      if (home && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = [...PARTS].reverse().find(([id]) => document.getElementById(id))![0]
      setNow(k)
      const own = document.getElementById('theme')
      setLone(!own || own.getBoundingClientRect().bottom <= 0)
    }
    mark(); addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark)
    return () => { removeEventListener('scroll', mark); removeEventListener('resize', mark) }
  }, [home])

  return (
    <>
      <div className="side">
        <nav className="dock" aria-label="Sections">
          {parts.map(([id, name, icon]) => <a key={id} href={`/#${id}`} aria-label={name} title={name} aria-current={now === id || undefined}><Icon id={icon} /></a>)}
        </nav>
        <ThemeButton className="lone" hidden={!lone} />
      </div>
      <button id="catBtn" type="button" aria-pressed={cat} aria-label="Toggle cat" onClick={() => setCat(!cat)}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="#f7a823" d="M2 1l4.500 3h5L16 1l1 8c0 5-4 8-8 8s-8-3-8-8Z" /><path fill="#e2572b" d="M3 3l2 1.600L3.300 7ZM15 3l-2 1.600L14.700 7ZM8 11.500h2L9 12.800Z" /><path d="M5.500 8v1.600M12.500 8v1.600" stroke="#3b1d0a" strokeWidth="1.600" strokeLinecap="round" /><path d="M6.500 13.200q1.200 1.200 2.500 0 1.300 1.200 2.500 0" fill="none" stroke="#3b1d0a" strokeLinecap="round" /></svg>
      </button>
      {cat && <Cat />}
      <Search parts={parts} projects={projects} socials={socials} skills={sections.skills} toggleCat={() => setCat(c => !c)} />
    </>
  )
}

type Hit = { group: string; name: string; icon: string; run: () => void }

function Search({ parts, projects, socials, skills, toggleCat }: { parts: string[][]; projects: Props['projects']; socials: Props['socials']; skills: boolean; toggleCat: () => void }) {
  const box = useRef<HTMLDialogElement>(null), field = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null)
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const router = useRouter()
  const toggle = useCallback(() => {
    if (box.current!.open) return box.current!.close()
    setQ(''); setAt(0); box.current!.showModal(); field.current!.focus()
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggle() } }
    addEventListener('keydown', key); addEventListener('open-search', toggle)
    return () => { removeEventListener('keydown', key); removeEventListener('open-search', toggle) }
  }, [toggle])
  useEffect(() => { list.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest' }) }, [at, q])

  const go = (id: string) => () => { const el = document.getElementById(id); if (el) el.scrollIntoView(); else router.push(`/#${id}`) }
  const all: Hit[] = [
    ...parts.map(([id, name, icon]) => ({ group: 'Navigation', name, icon, run: go(id) })),
    ...(skills ? [{ group: 'Navigation', name: 'Skills', icon: 'tool', run: go('skills') }] : []),
    ...projects.map(p => ({ group: 'Projects', name: p.title, icon: 'fold', run: () => router.push(`/projects/${p.slug}`) })),
    ...socials.map(s => ({ group: 'Socials', name: s.label, icon: s.icon, run: () => { if (s.url.startsWith('mailto:')) location.href = s.url; else open(s.url, '_blank', 'noopener') } })),
    { group: 'Actions', name: 'Toggle theme', icon: 'moon', run: flipTheme }, { group: 'Actions', name: 'Toggle cat', icon: 'home', run: toggleCat },
  ]
  const hits = all.filter(h => `${h.name} ${h.group}`.toLowerCase().includes(q.trim().toLowerCase()))
  const pick = (h?: Hit) => { if (h) { box.current!.close(); h.run() } }
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (d && hits.length) { e.preventDefault(); setAt((at + d + hits.length) % hits.length) }
    if (e.key === 'Enter') { e.preventDefault(); pick(hits[at]) }
  }
  return (
    <dialog ref={box} aria-label="Search this site" onClick={e => e.target === box.current && box.current.close()}>
      <div className="ask"><Icon id="search" /><input ref={field} value={q} onChange={e => { setQ(e.target.value); setAt(0) }} onKeyDown={keys} placeholder="Type a command or search..." autoComplete="off" aria-label="Search" /></div>
      <div id="hits" ref={list}>
        {hits.map((h, i) => (
          <div key={h.group + h.name + i}>
            {hits[i - 1]?.group !== h.group && <h4>{h.group}</h4>}
            <button type="button" tabIndex={-1} className={i === at ? 'on' : ''} onClick={() => pick(h)}><Icon id={h.icon} />{h.name}</button>
          </div>
        ))}
        {!hits.length && <p>No results found.</p>}
      </div>
    </dialog>
  )
}

const TOP = ['.............#..#..', '.##.........#w##w#.', '#w#.........#wwwww#', '#w##########ww#w#w#', '.#wwwwwwwwwwwwwwww#', '..#wwwwwwwwwwwwww#.', '..#wwwwwwwwww####..']
const POSES: Record<string, string[]> = {
  a: [...TOP, '.#ww##ww##ww#......', '#w##.#w#.#ww#......', '.#....#...#w#......', '...........#.......'],
  b: [...TOP, '..#ww###ww#ww#.....', '...#ww##w#.#w#.....', '....##.##...#......'],
  sit: ['..#.......#........', '.#w#.....#w#.......', '.#ww#####ww#.......', '.#wwwwwwwww#.......', '.#w#wwwww#w#.......', '.#wwww#wwww#.......', '..#wwwwwww#........', '...#######.........', '..#wwwwwww#..##....', '..#wwwwwww#.#w#....', '.#wwwwwwwww##w#....', '.#ww#www#ww#w#.....', '.#ww#www#wwww#.....', '..###########......'],
  nap: ['', '', '', '', '', '....#....#.........', '...#w#..#w#........', '...#ww##ww#........', '..#wwwwwwww####....', '..#w##ww##wwwww##..', '..#wwwwwwwwwwwwww#.', '..#www##wwwwwwwww#.', '...#wwwwww#wwwwww#.', '....##############.'],
}

/** A pixel cat that runs after the pointer, sits, then naps. */
function Cat() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!, still = matchMedia('(prefers-reduced-motion:reduce)').matches
    let x = Math.min(innerWidth * 0.5, 540), y = innerHeight * 0.52, gx = x, gy = y, face = 1, id = 0, step = 0
    let rest: ReturnType<typeof setTimeout> | undefined
    const pose = (k: string) => { for (const s of el.children as unknown as SVGElement[]) s.style.display = s.dataset.k === k ? '' : 'none' }
    const put = () => { el.style.transform = `translate(${x - 19}px,${y - 14}px) scaleX(${face})` }
    const chase = () => {
      id = 0
      const dx = gx - x, dy = gy - y, d = Math.hypot(dx, dy)
      if (d < 44) { pose('sit'); clearTimeout(rest); rest = setTimeout(() => pose('nap'), 4000); return }
      const v = Math.min(3.4, d - 40)
      x += (dx / d) * v; y += (dy / d) * v
      if (Math.abs(dx) > 6) face = dx > 0 ? 1 : -1
      pose(step++ % 16 < 8 ? 'a' : 'b'); put(); id = requestAnimationFrame(chase)
    }
    const move = (e: PointerEvent) => {
      if (still || e.pointerType === 'touch') return
      gx = e.clientX; gy = e.clientY
      if (!id && Math.hypot(gx - x, gy - y) > 60) { clearTimeout(rest); id = requestAnimationFrame(chase) }
    }
    pose('sit'); put(); addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(id); clearTimeout(rest) }
  }, [])
  return (
    <div id="cat" ref={ref} aria-hidden="true">
      {Object.entries(POSES).map(([k, rows]) => (
        <svg key={k} data-k={k} viewBox="0 0 19 14" shapeRendering="crispEdges" style={{ display: k === 'sit' ? undefined : 'none' }}>
          {['#', 'w'].map(c => <path key={c} fill={c === '#' ? '#111' : '#fff'} d={rows.flatMap((r, y) => [...r].map((v, x) => (v === c ? `M${x} ${y}h1.03v1.03h-1.03z` : ''))).join('')} />)}
        </svg>
      ))}
    </div>
  )
}
