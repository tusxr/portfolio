import type { Metadata } from 'next'
import Link from 'next/link'
import { SubPage } from '@/components/ui'
import { getSite } from '@/lib/content'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Projects', alternates: { canonical: '/projects' } }

export default async function Projects() {
  const { projects } = await getSite()
  return (
    <SubPage title="Projects">
      {!projects.length && <p className="note">Projects are on the way.</p>}
      <ul className="cards">
        {projects.map((p, i) => (
          <li key={p.id}><Link href={`/projects/${p.slug}`}>
            {p.cover_url ? <img src={p.cover_url} alt="" loading="lazy" /> : <span className="blank mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>}
            <h2>{p.title}</h2><p className="mono">{p.category}</p><p>{p.summary}</p>
          </Link></li>
        ))}
      </ul>
    </SubPage>
  )
}
