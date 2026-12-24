'use client'
import { useEffect, useRef } from 'react'

/** Falling snow over the banner, pushed by the pointer. Stops when off screen. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, box = c.parentElement!, g = c.getContext('2d')
    if (!g) return
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    let W = 0, H = 0, wind = 0.25, aim = 0.25, on = true, id = 0
    let flakes: { x: number; y: number; r: number; a: number; p: number }[] = []
    const draw = () => {
      g.clearRect(0, 0, W, H); g.fillStyle = '#fff'
      for (const f of flakes) { g.globalAlpha = f.a; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill() }
    }
    const step = () => {
      id = 0; wind += (aim - wind) * 0.03
      for (const f of flakes) {
        f.p += 0.012; f.y += f.r * 0.34 + 0.12; f.x += wind * f.r * 0.8 + Math.sin(f.p) * 0.25
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W }
        if (f.x > W + 4) f.x = -4
        if (f.x < -4) f.x = W + 4
      }
      draw(); run()
    }
    const run = () => { if (on && !still && !id) id = requestAnimationFrame(step) }
    const size = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2)
      W = box.clientWidth; H = box.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0)
      flakes = Array.from({ length: Math.min(190, Math.floor(W / 7)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() ** 2 * 2.6, a: 0.45 + Math.random() * 0.5, p: Math.random() * 7 }))
      draw()
    })
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; run() })
    const move = (e: PointerEvent) => { aim = ((e.clientX - box.getBoundingClientRect().left) / W - 0.5) * 3.4 }
    const leave = () => { aim = 0.25 }
    size.observe(box); seen.observe(box); box.addEventListener('pointermove', move); box.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(id); size.disconnect(); seen.disconnect(); box.removeEventListener('pointermove', move); box.removeEventListener('pointerleave', leave) }
  }, [])
  return <canvas ref={ref} aria-hidden="true" />
}
