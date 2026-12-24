import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Gallery } from '@/components/media'
import { Flow } from '@/components/projects'
import { Rich } from '@/components/rich'
import { Bold, Icon, Tags } from '@/components/ui'
import { getSite } from '@/lib/content'

export const revalidate = 3600
type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => (await getSite()).projects.map(p => ({ slug: p.slug }))

const find = async (params: Props['params']) => {
  const { slug } = await params
  return (await getSite()).projects.find(p => p.slug === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params)
  if (!p) return {}
  return { title: p.title, description: p.summary || undefined, alternates: { canonical: `/projects/${p.slug}` }, openGraph: { title: p.title, description: p.summary, ...(p.cover_url && { images: [p.cover_url] }) } }
}

export default async function ProjectPage({ params }: Props) {
  const p = await find(params)
  if (!p) notFound()
  return (
    <main className="sub-page">
      <div className="col"><Link className="back" href="/projects"><Icon id="back" />Projects</Link></div>
      <div className="strip"><h1 className="plain">{p.title}</h1></div>
      <article className="col one">
        <p className="mono kind">{[p.category, p.label].filter(Boolean).join(' · ')}</p>
        {p.summary && <p className="lead">{p.summary}</p>}
        {(p.live_url || p.source_url) && <div className="links">
          {p.live_url && <a className="key big" href={p.live_url} target="_blank" rel="noopener">Open live site<Icon id="out" /></a>}
          {p.source_url && <a className="soc" href={p.source_url} target="_blank" rel="noopener"><Icon id="git" />Source</a>}
        </div>}
        {p.cover_url && <img className="cover" src={p.cover_url} alt="" />}
        <Flow p={p} />
        {p.points.length > 0 && <ul className="dash">{p.points.map(t => <li key={t}><Bold>{t}</Bold></li>)}</ul>}
        {p.media.length > 0 && <Gallery media={p.media} title={p.title} />}
        {p.body && <Rich text={p.body} />}
        {p.tech.length > 0 && <><p className="lab">Skills &amp; Technologies</p><Tags list={p.tech} /></>}
      </article>
    </main>
  )
}
