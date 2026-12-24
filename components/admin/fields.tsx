'use client'
import { useId, useRef, useState } from 'react'
import type { Field, Shape } from '@/lib/schema'
import type { Media, Step } from '@/lib/types'
import { videoFrom } from '@/lib/video'
import { Crop } from './crop'
import { upload } from './upload'

type P<T> = { f: Field; value: T; set: (v: T) => void; error?: string }

/** Set while files are on their way, so a form cannot be saved half way through. */
export type Busy = (change: 1 | -1) => void

function Shell({ f, id, error, children }: { f: Field; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={`f${error ? ' wrong' : ''}`}>
      <label htmlFor={id}>{f.label}{f.required && <i> (needed)</i>}</label>
      {children}
      {error ? <p className="bad" id={id + 'e'}>{error}</p> : f.help && <p className="help" id={id + 'e'}>{f.help}</p>}
    </div>
  )
}

export function FieldInput({ f, value, set, error, busy }: P<any> & { busy: Busy }) {
  const id = useId()
  const common = { id, 'aria-invalid': !!error || undefined, 'aria-describedby': error || f.help ? id + 'e' : undefined }
  const shell = (x: React.ReactNode) => <Shell f={f} id={id} error={error}>{x}</Shell>
  switch (f.type) {
    case 'check': return <label className="tick"><input type="checkbox" checked={!!value} onChange={e => set(e.target.checked)} />{f.label}</label>
    case 'area': return shell(<textarea {...common} rows={f.key === 'body' ? 12 : 3} value={value ?? ''} onChange={e => set(e.target.value)} />)
    case 'lines': return shell(<textarea {...common} rows={Math.max(3, (value?.length ?? 0) + 1)} value={(value ?? []).join('\n')} onChange={e => set(e.target.value.split('\n'))} />)
    case 'tags': return shell(<Tags common={common} value={value ?? []} set={set} />)
    case 'icon': return shell(<IconPick common={common} f={f} value={value ?? ''} set={set} />)
    case 'image': case 'pdf': return shell(<FilePick common={common} f={f} value={value ?? ''} set={set} busy={busy} />)
    case 'flow': return shell(<Flow id={id} value={value ?? []} set={set} />)
    case 'media': return shell(<MediaList id={id} value={value ?? []} set={set} busy={busy} />)
    default: return shell(<input {...common} type="text" inputMode={f.type === 'url' ? 'url' : undefined} value={value ?? ''} onChange={e => set(e.target.value)} />)
  }
}

function Tags({ common, value, set }: { common: object; value: string[]; set: (v: string[]) => void }) {
  const [text, setText] = useState('')
  const add = (s: string) => { const more = s.split(',').map(x => x.trim()).filter(x => x && !value.includes(x)); if (more.length) set([...value, ...new Set(more)]); setText('') }
  return (
    <div className="chips">
      {value.map(t => <span key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => set(value.filter(x => x !== t))}>×</button></span>)}
      <input {...common} value={text} placeholder="Type, then press Enter" onBlur={() => add(text)}
        onChange={e => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(text) } if (e.key === 'Backspace' && !text && value.length) set(value.slice(0, -1)) }} />
    </div>
  )
}

function IconPick({ common, f, value, set }: { common: object; f: Field; value: string; set: (v: string) => void }) {
  const social = f.options!.some(o => o[0] === 'mail')
  return (
    <div className="row">
      <svg className="show" viewBox="0 0 24 24" aria-hidden="true">{value && <use href={`/icons.svg#${social ? 's' : 'b'}-${value}`} />}</svg>
      <select {...common} value={value} onChange={e => set(e.target.value)}>
        <option value="">No icon</option>
        {[...f.options!].sort((a, b) => a[1].localeCompare(b[1])).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
    </div>
  )
}

function useUpload(busy: Busy) {
  const [state, setState] = useState<{ percent?: number; name?: string; error?: string }>({})
  const send = async (files: File[], each: (url: string, file: File) => void) => {
    busy(1)
    const errors: string[] = []
    for (const file of files) {
      setState({ percent: 0, name: file.name })
      try { each(await upload(file, percent => setState({ percent, name: file.name })), file) } catch (e) { errors.push(`${file.name}: ${(e as Error).message}`) }
    }
    setState(errors.length ? { error: errors.join(' ') } : {})
    busy(-1)
  }
  const view = state.name ? <p className="help" role="status">Uploading {state.name}… {state.percent}%<progress max={100} value={state.percent} /></p>
    : state.error ? <p className="bad" role="alert">{state.error}</p> : null
  return { send, view, going: !!state.name }
}

/** The full image behind each crop made since the page was opened, so cropping again can bring back what was cut off. */
const originals = new Map<string, File>()
type Then = (cropped: File, from: File) => void

/** Opens the crop window for a new file, or for an image that is already uploaded. */
function useCrop() {
  const [job, setJob] = useState<{ file: File; whole: boolean; then: Then } | null>(null)
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(false)
  const file = (f: File, then: Then) => { setError(''); setJob({ file: f, whole: true, then }) }
  const url = async (link: string, then: Then) => {
    const known = originals.get(link)
    if (known) return file(known, then)
    setError(''); setOpening(true)
    try {
      const r = await fetch(link, { cache: 'reload' })
      const blob = await r.blob()
      if (!r.ok || !blob.type.startsWith('image/')) throw new Error()
      if (blob.type === 'image/gif') setError('GIFs cannot be cropped, because they would stop moving.')
      else setJob({ file: new File([blob], 'image', { type: blob.type }), whole: false, then })
    } catch {
      setError('This image could not be opened for cropping. If it is on another website, save it to your computer and upload it here.')
    }
    setOpening(false)
  }
  const view = (shape?: Shape) => <>
    {error && <p className="bad" role="alert">{error}</p>}
    {job && <Crop file={job.file} whole={job.whole} shape={shape} close={() => setJob(null)} done={f => { setJob(null); job.then(f, job.file) }} />}
  </>
  return { file, url, view, opening }
}

function FilePick({ common, f, value, set, busy }: { common: object; f: Field; value: string; set: (v: string) => void; busy: Busy }) {
  const input = useRef<HTMLInputElement>(null)
  const up = useUpload(busy)
  const crop = useCrop()
  const image = f.type === 'image'
  const send: Then = (file, from) => up.send([file], url => { originals.set(url, from); set(url) })
  return (
    <div>
      {value && image && <img className="thumb" src={value} alt="" />}
      <div className="row">
        <input {...common} type="text" inputMode="url" placeholder="Upload, or paste a link" value={value} onChange={e => set(e.target.value)} />
        <button type="button" className="b" disabled={up.going} onClick={() => input.current!.click()}>{value ? 'Replace' : 'Upload'}</button>
        {value && image && <button type="button" className="b" disabled={up.going || crop.opening} onClick={() => crop.url(value, send)}>Crop</button>}
        {value && <button type="button" className="b" onClick={() => set('')}>Remove</button>}
      </div>
      <input ref={input} type="file" hidden data-field={f.key} accept={image ? 'image/jpeg,image/png,image/webp,image/gif,image/avif' : 'application/pdf'}
        onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; if (image && file.type !== 'image/gif') crop.file(file, send); else up.send([file], set) }} />
      {up.view}
      {crop.view(f.shape)}
    </div>
  )
}

function Flow({ id, value, set }: { id: string; value: Step[]; set: (v: Step[]) => void }) {
  const rows = Array.from({ length: 4 }, (_, i) => value[i] ?? { k: '', v: '' })
  const edit = (i: number, part: Partial<Step>) => set(rows.map((r, j) => (j === i ? { ...r, ...part } : r)))
  return (
    <div className="steps">
      {rows.map((r, i) => (
        <div key={i}>
          <input id={i ? undefined : id} aria-label={`Step ${i + 1} action`} placeholder={['Type', 'Send', 'Check', 'Store'][i]} maxLength={24} value={r.k} onChange={e => edit(i, { k: e.target.value })} />
          <input aria-label={`Step ${i + 1} tool`} placeholder={['React', 'API', 'Node.js', 'Postgres'][i]} maxLength={24} value={r.v} onChange={e => edit(i, { v: e.target.value })} />
        </div>
      ))}
    </div>
  )
}

function MediaList({ id, value, set, busy }: { id: string; value: Media[]; set: (v: Media[]) => void; busy: Busy }) {
  const files = useRef<HTMLInputElement>(null)
  const latest = useRef(value)
  latest.current = value
  const change = (v: Media[]) => { latest.current = v; set(v) }
  const up = useUpload(busy)
  const crop = useCrop()
  const recrop = (old: string) => crop.url(old, (file, from) => up.send([file], url => { originals.set(url, from); change(latest.current.map(m => (m.url === old ? { ...m, url } : m))) }))
  const [link, setLink] = useState('')
  const [wrong, setWrong] = useState(false)
  const addLink = () => {
    const url = /^[a-z]+:/i.test(link.trim()) ? link.trim() : 'https://' + link.trim()
    if (!videoFrom(url)) return setWrong(true)
    change([...value, { type: 'embed', url, caption: '' }]); setLink(''); setWrong(false)
  }
  const move = (i: number, by: number) => { const v = [...value]; [v[i], v[i + by]] = [v[i + by], v[i]]; change(v) }
  return (
    <div className="media">
      {value.map((m, i) => (
        <div className="item" key={m.url + i}>
          {m.type === 'image' ? <img src={m.url} alt="" /> : m.type === 'video' ? <video src={m.url + '#t=0.1'} muted preload="metadata" /> : videoFrom(m.url)?.poster ? <img src={videoFrom(m.url)!.poster!} alt="" /> : <span className="ph">{videoFrom(m.url)?.site ?? 'Video'}</span>}
          <input aria-label={`Caption for item ${i + 1}`} placeholder={m.type === 'image' ? 'Describe the image' : 'Caption'} maxLength={200} value={m.caption} onChange={e => change(value.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
          <div className="mini">
            <button type="button" className="b" aria-label={`Move item ${i + 1} up`} disabled={!i} onClick={() => move(i, -1)}>↑</button>
            <button type="button" className="b" aria-label={`Move item ${i + 1} down`} disabled={i === value.length - 1} onClick={() => move(i, 1)}>↓</button>
            {m.type === 'image' && <button type="button" className="b" aria-label={`Crop item ${i + 1}`} disabled={up.going || crop.opening} onClick={() => recrop(m.url)}>Crop</button>}
            <button type="button" className="b" onClick={() => change(value.filter((_, j) => j !== i))}>Remove</button>
          </div>
        </div>
      ))}
      <div className="row"><button type="button" className="b" id={id} disabled={up.going} onClick={() => files.current!.click()}>Upload images or videos</button><span className="help">Up to 50 MB each</span></div>
      <input ref={files} type="file" hidden multiple data-field="media" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime"
        onChange={e => { const list = [...(e.target.files ?? [])]; e.target.value = ''; if (list.length) up.send(list, (url, file) => change([...latest.current, { type: file.type.startsWith('video/') ? 'video' : 'image', url, caption: '' }])) }} />
      {up.view}
      {crop.view()}
      <div className="row">
        <input aria-label="YouTube or Vimeo link" inputMode="url" placeholder="Or paste a YouTube or Vimeo link" value={link} onChange={e => { setLink(e.target.value); setWrong(false) }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLink() } }} />
        <button type="button" className="b" disabled={!link.trim()} onClick={addLink}>Add video</button>
      </div>
      {wrong && <p className="bad" role="alert">That is not a YouTube or Vimeo video link.</p>}
    </div>
  )
}
