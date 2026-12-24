'use client'
import { useEffect, useRef } from 'react'

/** How far each layer trails behind the page as it scrolls. 0 moves with the page, 1 would stand still. */
const LAYERS: [string, number][] = [['sky', 0.55], ['far', 0.38], ['peaks', 0.22], ['ground', 0]]

/** The banner picture. Its parts move at different speeds on scroll, which gives it depth. */
export function Scene({ image }: { image: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current!
    const still = matchMedia('(prefers-reduced-motion:reduce)')
    let id = 0
    const move = () => {
      id = 0
      const y = still.matches ? 0 : Math.min(Math.max(scrollY, 0), box.offsetHeight)
      for (const el of box.children as HTMLCollectionOf<HTMLElement>) el.style.transform = `translate3d(0,${y * +el.dataset.depth!}px,0)`
    }
    const soon = () => { id ||= requestAnimationFrame(move) }
    move()
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); still.addEventListener('change', soon)
    return () => { cancelAnimationFrame(id); removeEventListener('scroll', soon); removeEventListener('resize', soon); still.removeEventListener('change', soon) }
  }, [image])
  return (
    <div className="layers" ref={ref}>
      {image ? <img src={image} alt="" data-depth={0.35} /> : LAYERS.map(([name, depth]) => <div key={name} className={name} data-depth={depth} />)}
    </div>
  )
}
