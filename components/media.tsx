'use client'
import { useState } from 'react'
import type { Media } from '@/lib/types'
import { videoFrom } from '@/lib/video'
import { Icon } from './ui'

/** YouTube and Vimeo load only after a click, which keeps the page fast and private. */
function Embed({ url, title }: { url: string; title: string }) {
  const [on, set] = useState(false)
  const v = videoFrom(url)
  if (!v) return null
  if (on) return <iframe className="frame" src={v.src + '&autoplay=1'} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
  return (
    <button type="button" className="frame poster" onClick={() => set(true)} aria-label={`Play video: ${title}`}>
      {v.poster && <img src={v.poster} alt="" loading="lazy" />}<span className="play"><Icon id="play" /></span><span className="from mono">{v.site}</span>
    </button>
  )
}

export function Gallery({ media, title }: { media: Media[]; title: string }) {
  return (
    <div className="gallery">
      {media.map((m, i) => (
        <figure key={i}>
          {m.type === 'image' ? <a href={m.url} target="_blank" rel="noopener"><img src={m.url} alt={m.caption || `${title}, image ${i + 1}`} loading="lazy" /></a>
            : m.type === 'video' ? <video src={m.url + '#t=0.1'} controls playsInline preload="metadata" aria-label={m.caption || `${title}, video`} />
            : <Embed url={m.url} title={m.caption || title} />}
          {m.caption && <figcaption>{m.caption}</figcaption>}
        </figure>
      ))}
    </div>
  )
}
