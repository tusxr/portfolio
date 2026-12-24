import { Fragment } from 'react'
import { cleanUrl } from '@/lib/schema'
import { Bold } from './ui'

function Line({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\]\([^\s)]+\))/g).map((s, i) => {
    const m = s.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/)
    const url = m && cleanUrl(m[2])
    return url ? <a key={i} href={url} target="_blank" rel="noopener">{m[1]}</a> : <Fragment key={i}><Bold>{s}</Bold></Fragment>
  })
}

/** Headings (##), lists (-), paragraphs, **bold** and [links](https://…). No HTML gets through. */
export function Rich({ text }: { text: string }) {
  const blocks: { type: 'h' | 'ul' | 'p'; lines: string[] }[] = []
  let open = false
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) { open = false; continue }
    const type = /^#{1,6}\s/.test(line) ? 'h' : /^[-*]\s/.test(line) ? 'ul' : 'p'
    const last = blocks[blocks.length - 1]
    const body = line.replace(/^(#{1,6}|[-*])\s+/, '')
    if (open && last.type === type && type !== 'h') last.lines.push(body)
    else blocks.push({ type, lines: [body] })
    open = true
  }
  return (
    <div className="rich">
      {blocks.map((b, i) => b.type === 'h' ? <h2 key={i}>{b.lines[0]}</h2>
        : b.type === 'ul' ? <ul key={i}>{b.lines.map((l, j) => <li key={j}><Line>{l}</Line></li>)}</ul>
        : <p key={i}>{b.lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Line>{l}</Line></Fragment>)}</p>)}
    </div>
  )
}
