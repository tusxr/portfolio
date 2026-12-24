'use client'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { type Box, type Corner, most, move, pixels, resize, sizeTo, smallest, start } from '@/lib/crop'
import type { Shape } from '@/lib/schema'
import { cut } from './upload'

const SHAPES: [string, number | null][] = [['Free', null], ['Wide', 16 / 9], ['Standard', 4 / 3], ['Square', 1]]
const CORNERS: [Corner, string][] = [[[-1, -1], 'nw'], [[1, -1], 'ne'], [[-1, 1], 'sw'], [[1, 1], 'se']]

type Props = {
  file: File
  /** Set when the site always shows this image in one shape. */
  shape?: Shape
  /** Offers to upload the image as it is. */
  whole: boolean
  done: (file: File) => void
  close: () => void
}

/** A window for choosing which part of an image to use. */
export function Crop({ file, shape, whole, done, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; from: Box; corner: Corner | null } | null>(null)
  const [src, setSrc] = useState('')
  const [full, setFull] = useState<{ W: number; H: number } | null>(null)
  const [ratio, setRatio] = useState<number | null>(shape?.ratio ?? null)
  const [box, setBox] = useState<Box | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { const d = dialog.current!; if (!d.open) d.showModal() }, [])
  useEffect(() => { const url = URL.createObjectURL(file); setSrc(url); return () => URL.revokeObjectURL(url) }, [file])
  useEffect(() => { if (full) frame.current?.focus({ preventScroll: true }) }, [full])

  const loaded = () => {
    const { naturalWidth: W, naturalHeight: H } = img.current!
    if (!W || !H) return setError('This image could not be opened.')
    setFull({ W, H }); setBox(start(W, H, ratio))
  }
  const pick = (r: number | null) => { setRatio(r); if (r && full) setBox(start(full.W, full.H, r)) }

  const down = (e: React.PointerEvent) => {
    if (!box || drag.current || e.button) return
    const at = (e.target as HTMLElement).dataset.corner
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: box, corner: CORNERS.find(c => c[1] === at)?.[0] ?? null }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const go = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || !full || d.id !== e.pointerId) return
    const scale = full.W / area.current!.getBoundingClientRect().width
    const dx = (e.clientX - d.x) * scale
    const dy = (e.clientY - d.y) * scale
    setBox(d.corner ? resize(d.from, d.corner, dx, dy, full.W, full.H, ratio) : move(d.from, dx, dy, full.W, full.H))
  }
  const up = (e: React.PointerEvent) => { if (drag.current?.id === e.pointerId) drag.current = null }
  const keys = (e: React.KeyboardEvent) => {
    const to = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]
    if (!to || !box || !full) return
    e.preventDefault()
    const step = Math.max(1, Math.max(full.W, full.H) / (e.shiftKey ? 20 : 100))
    setBox(move(box, to[0] * step, to[1] * step, full.W, full.H))
  }
  const use = async () => {
    if (!box || !full) return
    setBusy(true); setError('')
    try { done(await cut(img.current!, pixels(box, full.W, full.H), file)) } catch { setBusy(false); setError('This image could not be cropped. Try a JPG or PNG.') }
  }

  const px = box && full && pixels(box, full.W, full.H)
  const pc = (n: number, of: number) => `${(n / of) * 100}%`
  const [low, high] = box && full ? [smallest(full.W, full.H, box.w / box.h), most(full.W, full.H, box.w / box.h)] : [0, 1]
  const size = box && high > low ? Math.round(((box.w - low) / (high - low)) * 100) : 100
  return createPortal(
    <dialog ref={dialog} className="adm crop" aria-labelledby="crop-title" onClose={close}>
      <h2 id="crop-title">Choose the part to use</h2>
      <p className="help" id="crop-help">Drag the box to move it. Drag a corner to change its size.</p>
      {!shape && <div className="shapes" role="group" aria-label="Shape">
        {SHAPES.map(([name, r]) => <button key={name} type="button" className="b" aria-pressed={r === ratio} disabled={!full} onClick={() => pick(r)}>{name}</button>)}
      </div>}
      <div className="stage">
        <div className="area" ref={area}>
          {src && <img ref={img} src={src} alt="" draggable={false} onLoad={loaded} onError={() => setError('This image could not be opened. Try a JPG or PNG.')} />}
          {box && full && (
            <div ref={frame} className="pickbox" tabIndex={0} role="group" aria-label="Selected part. Use the arrow keys to move it." aria-describedby="crop-help"
              style={{ left: pc(box.x, full.W), top: pc(box.y, full.H), width: pc(box.w, full.W), height: pc(box.h, full.H) }}
              onPointerDown={down} onPointerMove={go} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}>
              {CORNERS.map(([, name]) => <span key={name} className={name} data-corner={name} />)}
            </div>
          )}
        </div>
      </div>
      <label className="size">Size
        <input type="range" min={0} max={100} value={size} disabled={!full}
          onChange={e => box && full && setBox(sizeTo(box, low + ((high - low) * +e.target.value) / 100, full.W, full.H))} />
      </label>
      <p className="help">{px ? `${px.w} × ${px.h} pixels.` : error ? '' : 'Opening the image…'}{px && shape && px.w < shape.width && ' This part is small, so it may look blurry.'}</p>
      {error && <p className="bad" role="alert">{error}</p>}
      <div className="acts">
        <button type="button" className="b go" disabled={!box || busy} onClick={use}>{busy ? 'Cropping…' : 'Use this part'}</button>
        {whole && <button type="button" className="b" disabled={busy} onClick={() => done(file)}>Use whole image</button>}
        <button type="button" className="b" onClick={() => dialog.current!.close()}>Cancel</button>
      </div>
    </dialog>, document.body)
}
