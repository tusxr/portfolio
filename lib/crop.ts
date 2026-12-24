/** The chosen part of an image, in the image's own pixels. */
export type Box = { x: number; y: number; w: number; h: number }
export type Corner = [-1 | 1, -1 | 1]

const clamp = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high)
/** The smallest width allowed. Keeps the box big enough to grab. */
const least = (W: number, H: number, ratio: number) => Math.max(1, Math.min(W, H) * 0.08) * Math.max(1, ratio)
/** The largest width of this shape that fits. */
export const most = (W: number, H: number, ratio: number) => Math.min(W, H * ratio)
export const smallest = (W: number, H: number, ratio: number) => Math.min(least(W, H, ratio), most(W, H, ratio))

/** The largest box of a shape (width divided by height), in the middle. Without a shape, the whole image. */
export function start(W: number, H: number, ratio: number | null): Box {
  const w = ratio ? most(W, H, ratio) : W
  const h = ratio ? w / ratio : H
  return { x: (W - w) / 2, y: (H - h) / 2, w, h }
}

export const move = (b: Box, dx: number, dy: number, W: number, H: number): Box =>
  ({ ...b, x: clamp(b.x + dx, 0, W - b.w), y: clamp(b.y + dy, 0, H - b.h) })

/** Drags one corner while the opposite corner stays where it is. */
export function resize(b: Box, [sx, sy]: Corner, dx: number, dy: number, W: number, H: number, ratio: number | null): Box {
  const ax = sx > 0 ? b.x : b.x + b.w
  const ay = sy > 0 ? b.y : b.y + b.h
  const roomW = sx > 0 ? W - ax : ax
  const roomH = sy > 0 ? H - ay : ay
  let w = b.w + sx * dx
  let h = b.h + sy * dy
  if (ratio) {
    const max = most(roomW, roomH, ratio)
    w = clamp(Math.max(w, h * ratio), Math.min(least(W, H, ratio), max), max)
    h = w / ratio
  } else {
    const min = least(W, H, 1)
    w = clamp(w, Math.min(min, roomW), roomW)
    h = clamp(h, Math.min(min, roomH), roomH)
  }
  return { x: sx > 0 ? ax : ax - w, y: sy > 0 ? ay : ay - h, w, h }
}

/** Changes the size around the middle of the box and keeps its shape. */
export function sizeTo(b: Box, width: number, W: number, H: number): Box {
  const ratio = b.w / b.h
  const w = clamp(width, smallest(W, H, ratio), most(W, H, ratio))
  const h = w / ratio
  return { x: clamp(b.x + (b.w - w) / 2, 0, W - w), y: clamp(b.y + (b.h - h) / 2, 0, H - h), w, h }
}

/** Whole pixels that never reach past the edge of the image. */
export function pixels(b: Box, W: number, H: number): Box {
  const w = clamp(Math.round(b.w), 1, W)
  const h = clamp(Math.round(b.h), 1, H)
  return { x: clamp(Math.round(b.x), 0, W - w), y: clamp(Math.round(b.y), 0, H - h), w, h }
}
