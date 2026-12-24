import Link from 'next/link'
import { COLLECTIONS } from '@/lib/schema'
import { requireAdmin } from '@/lib/supabase'
import type { Profile } from '@/lib/types'

export default async function Overview() {
  const db = await requireAdmin()
  const [{ data }, ...lists] = await Promise.all([
    db.from('profile').select('*').maybeSingle(),
    ...Object.keys(COLLECTIONS).map(t => db.from(t).select('published')),
  ])
  const p = data as Profile | null
  const live = Object.fromEntries(Object.keys(COLLECTIONS).map((t, i) => [t, (lists[i].data ?? []).filter(r => r.published).length]))
  const todo: [boolean, string, string][] = [
    [!!p?.roles.length && !!p.bio.length, 'Add your roles, place and short bio', '/admin/profile'],
    [!!p?.photo_url, 'Upload your photo', '/admin/profile'],
    [live.socials > 0, 'Add your links', '/admin/socials'],
    [live.skills > 0, 'Add your skills', '/admin/skills'],
    [live.projects > 0, 'Publish a project', '/admin/projects'],
    [live.experience > 0, 'Publish your experience', '/admin/experience'],
    [live.courses > 0, 'Publish a course or certificate', '/admin/courses'],
    [!!p?.github, 'Add your GitHub username for the commit chart', '/admin/profile'],
    [!!p?.resume_url, 'Upload your resume', '/admin/profile'],
  ]
  const left = todo.filter(t => !t[0]).length
  return (
    <>
      <h1 className="plain">Overview</h1>
      <p className="intro">{left ? 'Sections with nothing published stay hidden on your site.' : 'Everything is filled in.'}</p>
      <ul className="todo">
        {todo.map(([done, text, href]) => <li key={text} className={done ? 'done' : ''}><span aria-hidden="true">{done ? '✓' : ''}</span><Link href={href}>{text}</Link>{done && <i>Done</i>}</li>)}
      </ul>
    </>
  )
}
