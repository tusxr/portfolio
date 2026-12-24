import { Chrome } from '@/components/chrome'
import { getSite } from '@/lib/content'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { profile: p, projects, socials, experience, courses, skills, sample } = await getSite()
  const github = socials.find(s => s.icon === 'git' && s.url)
  return (
    <>
      {children}
      <footer>
        <p>Built by <a href="/">{p.name}</a>.{github && <> Also find me on <a href={github.url} target="_blank" rel="noopener">GitHub</a>.</>}</p>
        <p className="mono">© {new Date().getFullYear()} {p.name} · All rights reserved</p>
      </footer>
      <Chrome
        projects={projects.map(x => ({ title: x.title, slug: x.slug }))}
        socials={socials.filter(s => s.url).map(s => ({ label: s.label, icon: s.icon, url: s.url }))}
        sections={{ work: experience.length > 0, courses: courses.length > 0, projects: projects.length > 0, activity: sample || !!p.github, skills: skills.length > 0, contact: p.show_contact }}
      />
    </>
  )
}
