import type { Entry, Site } from './types'

/** Shown only until Supabase is connected, so the design can be seen. Real content lives in /admin. */
const row = (id: number) => ({ id, published: true, position: id })
const entry = (e: Partial<Entry>): Entry => ({ ...row(1), org: '', logo_url: '', url: '', role: '', tag: '', period: '', place: '', points: [], skills: [], ...e })
const skills = 'html5:HTML5 css3:CSS3 javascript:JavaScript typescript:TypeScript react:React nextdotjs:Next.js tailwindcss:Tailwind_CSS vite:Vite figma:Figma nodedotjs:Node.js express:Express.js mongodb:MongoDB postgresql:PostgreSQL redis:Redis python:Python docker:Docker githubactions:GitHub_Actions linux:Linux git:Git github:GitHub postman:Postman vercel:Vercel'
const project = (id: number, title: string, category: string, flow: string, points: string[], tech: string[]) => ({
  ...row(id), slug: title.toLowerCase().replaceAll(' ', '-'), title, category, label: 'Sample project', summary: points[0], cover_url: '',
  flow: flow.split(' > ').map(s => { const [k, v] = s.split(':'); return { k, v } }), points, tech, body: '', media: [], source_url: '', live_url: '',
})

export const SAMPLE: Site = {
  sample: true,
  profile: {
    name: 'Tusar Manna', initials: 'TM', aside: 'tusar means snow ❄', roles: ['Fullstack Dev', 'Frontend Dev', 'Backend Dev'],
    place: 'Your City, Country', time_zone: '', photo_url: '', banner_url: '', resume_url: '', github: '',
    bio: ['I build web apps end to end, from the first screen to the last query.', 'Comfortable with interfaces, APIs, databases and getting it all online.'],
    quote: 'Your favourite quote goes here, one or two lines that sound like you.', quote_by: 'Who said it', seo_description: '', show_contact: true,
  },
  socials: [['GitHub', 'git'], ['LinkedIn', 'in'], ['X', 'x'], ['Email', 'mail']].map(([label, icon], i) => ({ ...row(i + 1), label, icon, url: '' })),
  skills: skills.split(' ').map((s, i) => { const [icon, name] = s.split(':'); return { ...row(i + 1), icon, name: name.replace('_', ' ') } }),
  experience: [entry({ org: 'Company Name', role: 'Your Role', tag: 'Internship', period: 'Start - End', place: 'City, Country', points: ['Say what you worked on as **your role**, and who used it.', 'Name **one feature or system** you built from start to finish.', 'Describe **a problem you fixed** and how you fixed it.', 'Add **a result with a number**, such as time saved or users reached.'], skills: ['Tools', 'You', 'Used', 'Here'] })],
  courses: [entry({ org: 'College or Course Name', role: 'Student', tag: 'Degree or Certificate', period: 'Start - Present', place: 'City or Remote', points: ['Say what you are **studying or have finished**.', 'List the **main subjects or tools** you learned.', 'Mention **a project** you made for it.'], skills: ['Main', 'Subjects', 'Here'] })],
  projects: [
    project(1, 'Live Chat', 'Realtime / Full-Stack', 'Type:React > Send:Socket > Route:Node.js > Store:MongoDB', ['Group and direct messages that arrive without a refresh, with typing and read status.', 'Messages written offline wait in a queue and send when the connection returns.', 'Older messages load in pages, so long conversations stay quick to open.'], ['React', 'Node.js', 'WebSocket', 'MongoDB']),
    project(2, 'Expense Tracker', 'Finance / Full-Stack', 'Add:Form > Check:API > Save:Postgres > Show:Charts', ['Records spending in a few taps and sorts it into monthly budgets.', 'Charts show where the money went, by category and by month.', 'A CSV import brings in older records and skips duplicates.'], ['Next.js', 'TypeScript', 'PostgreSQL']),
    project(3, 'Short Links', 'Backend / Service', 'Request:Express > Look up:Redis > Fall back:Postgres > Redirect:Browser', ['Turns long addresses into short ones and counts the visits to each link.', 'A cache answers repeat visits, so the database only handles new ones.', 'Limits requests per visitor to keep out abuse.'], ['Express', 'Redis', 'PostgreSQL', 'Docker']),
    project(4, 'Job Board', 'Search / Listings', 'Post:Next.js > Index:Search > Filter:API > Apply:Email', ['Employers post openings, and applicants filter them by skill, place and pay.', 'Applications go out by email with a status page for each one.', 'Listings close on their own after the last date.'], ['Next.js', 'Tailwind CSS', 'MongoDB']),
  ],
}
