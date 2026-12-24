'use client'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Icon } from './ui'

const second = (f: () => void) => { const t = setInterval(f, 1000); return () => clearInterval(t) }

export function Clock({ id, locale, zone, hidden }: { id?: string; locale: string; zone: string; hidden?: boolean }) {
  const now = useSyncExternalStore(second, () => Math.floor(Date.now() / 1000), () => 0)
  const text = now ? new Date(now * 1000).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', ...(zone && { timeZone: zone }) }) : '\u00a0'
  return <span id={id} aria-hidden={hidden || undefined}>{text}</span>
}

export function Roles({ roles }: { roles: string[] }) {
  const el = useRef<HTMLDivElement>(null)
  const [i, set] = useState(0)
  useEffect(() => {
    if (roles.length < 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    let out: ReturnType<typeof setTimeout>
    const t = setInterval(() => {
      if (el.current) Object.assign(el.current.style, { opacity: '0', filter: 'blur(4px)' })
      out = setTimeout(() => { set(n => (n + 1) % roles.length); if (el.current) Object.assign(el.current.style, { opacity: '1', filter: '' }) }, 300)
    }, 2800)
    return () => { clearInterval(t); clearTimeout(out) }
  }, [roles.length])
  return <div className="mono" id="role" ref={el}>{roles[i]}</div>
}

const watchTheme = (f: () => void) => { const o = new MutationObserver(f); o.observe(document.documentElement, { attributeFilter: ['data-theme'] }); return () => o.disconnect() }
export const flipTheme = () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = next
  try { localStorage.setItem('tm-theme', next) } catch {}
}
export function ThemeButton({ className, id, hidden }: { className: string; id?: string; hidden?: boolean }) {
  const theme = useSyncExternalStore(watchTheme, () => document.documentElement.dataset.theme, () => 'dark')
  return <button type="button" className={className} id={id} hidden={hidden} onClick={flipTheme} aria-label="Toggle theme"><Icon id={theme === 'light' ? 'sun' : 'moon'} /></button>
}

const never = () => () => {}
export function OpenSearch() {
  const mac = useSyncExternalStore(never, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false)
  return (
    <button type="button" className="key mono" aria-label="Open search" onClick={() => dispatchEvent(new Event('open-search'))}>
      <Icon id="search" className="m" /><span id="cmd">{mac ? '⌘' : 'Ctrl'}</span><span className="w">K</span>
    </button>
  )
}
