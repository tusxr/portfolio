'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Menu({ items }: { items: { href: string; name: string; count?: number }[] }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin">
      {items.map(i => <Link key={i.href} href={i.href} aria-current={(i.href === '/admin' ? path === i.href : path.startsWith(i.href)) ? 'page' : undefined}>{i.name}{!!i.count && <b aria-label={`${i.count} unread`}>{i.count}</b>}</Link>)}
    </nav>
  )
}
