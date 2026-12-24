import { Contact } from '@/components/contact'
import { CommitChart } from '@/components/commits'
import { Clock, OpenSearch, Roles, ThemeButton } from '@/components/live'
import { ProjectPicker } from '@/components/projects'
import { Scene } from '@/components/scene'
import { Snow } from '@/components/snow'
import { Bold, Entries, Icon, Strip, ViewAll } from '@/components/ui'
import { getCommits, getSite, sampleCommits } from '@/lib/content'
import type { Skill } from '@/lib/types'

export const revalidate = 3600

export default async function Home() {
  const { sample, profile: p, socials, skills, experience, courses, projects } = await getSite()
  const days = sample ? sampleCommits() : p.github ? await getCommits(p.github) : null
  const half = skills.length > 9 ? Math.ceil(skills.length / 2) : skills.length
  return (
    <>
      <main>
        <div id="home" className="scene">
          <Scene image={p.banner_url} />
          <Snow />
          <Clock id="led" locale="en-GB" zone={p.time_zone} hidden />
        </div>
        <div className="col">
          {p.aside && <span className="say" aria-hidden="true">{p.aside}</span>}
          <div className="who">
            <div className="face">{p.photo_url ? <img src={p.photo_url} alt={p.name} /> : <div aria-hidden="true">{p.initials}</div>}</div>
            <div>
              <h1>{p.name}</h1>
              {p.roles.length > 0 && <Roles roles={p.roles} />}
              <div className="meta">
                {p.place && <span><Icon id="pin" />{p.place}</span>}
                <span className="mono"><Icon id="clock" /><Clock locale="en-US" zone={p.time_zone} /></span>
              </div>
            </div>
            <div className="tools"><OpenSearch /><ThemeButton className="key" id="theme" /></div>
          </div>
          {p.bio.length > 0 && <ul className="dots">{p.bio.map(b => <li key={b}><Bold>{b}</Bold></li>)}</ul>}
          {(socials.length > 0 || p.resume_url) && <>
            <p className="here">Here are my <b>socials</b></p>
            <div className="social">
              {socials.map(s => s.url
                ? <a key={s.id} className="soc" href={s.url} {...(s.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener' })}><Icon id={s.icon} />{s.label}</a>
                : <span key={s.id} className="soc"><Icon id={s.icon} />{s.label}</span>)}
              {p.resume_url && <a className="soc" href={p.resume_url} target="_blank" rel="noopener"><Icon id="file" />Resume</a>}
            </div>
          </>}
          {sample && <p className="note">Preview with sample content. Connect Supabase, then add your own at <a href="/admin">/admin</a>.</p>}
          {skills.length > 0 && <>
            <h2 className="sk" id="skills">Skills</h2>
            <div className="belts"><Belt skills={skills.slice(0, half)} />{half < skills.length && <Belt skills={skills.slice(half)} />}</div>
          </>}
        </div>

        {experience.length > 0 && <section id="work"><Strip>Experience</Strip><div className="col">
          <Entries list={experience.slice(0, 2)} />{experience.length > 2 && <ViewAll href="/experience" />}
        </div></section>}
        {courses.length > 0 && <section id="courses"><Strip>Courses &amp; Certificates</Strip><div className="col">
          <Entries list={courses.slice(0, 2)} />{courses.length > 2 && <ViewAll href="/courses" />}
        </div></section>}
        {projects.length > 0 && <section id="projects"><Strip>Projects</Strip><div className="col">
          <ProjectPicker projects={projects.slice(0, 4)} /><ViewAll href="/projects" />
        </div></section>}
        {(sample || p.github) && <section id="activity"><Strip>GitHub</Strip><div className="col">
          {days ? <CommitChart days={days} source={sample ? 'sample data' : '@' + p.github} />
            : <p className="note">Commit activity could not be loaded right now. See it on <a href={`https://github.com/${p.github}`}>GitHub</a>.</p>}
        </div></section>}
        {p.show_contact && <section id="contact"><Strip>Contact</Strip><div className="col"><Contact /></div></section>}
      </main>
      {p.quote && <div className="quote"><p>“{p.quote}”</p>{p.quote_by && <div className="mono">{p.quote_by}</div>}</div>}
    </>
  )
}

/** One moving row. The list is repeated until it is wide enough to loop without a gap. */
function Belt({ skills }: { skills: Skill[] }) {
  const times = Math.max(1, Math.ceil(9 / skills.length))
  const row = Array.from({ length: times }, () => skills).flat()
  const list = (copy: boolean) => (
    <ul aria-hidden={copy || undefined}>
      {row.map((s, i) => <li key={i} aria-hidden={i >= skills.length || undefined}>{s.icon && <svg viewBox="0 0 24 24" aria-hidden="true"><use href={`/icons.svg#b-${s.icon}`} /></svg>}{s.name}</li>)}
    </ul>
  )
  return <div className="belt"><div className="run">{list(false)}{list(true)}</div></div>
}
