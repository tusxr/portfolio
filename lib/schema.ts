import { SKILL_ICONS, SOCIAL_ICONS } from './icons'
import { videoFrom } from './video'

/**
 * What /admin can edit. The forms, the lists and the checks on saving are all built from this file,
 * so adding a field means adding a line here and a column in supabase/setup.sql.
 */
/** For images the site always shows in one shape: width divided by height, and the width it looks sharp at. */
export type Shape = { ratio: number; width: number }
export type Field = {
  key: string
  label: string
  type: 'text' | 'area' | 'lines' | 'tags' | 'url' | 'image' | 'pdf' | 'icon' | 'flow' | 'media' | 'check'
  help?: string
  required?: boolean
  max?: number
  options?: [string, string][]
  shape?: Shape
}

const entry = (org: string, tag: string): Field[] => [
  { key: 'org', label: org, type: 'text', required: true, max: 120 },
  { key: 'role', label: 'Your role', type: 'text', max: 120 },
  { key: 'tag', label: 'Tag', type: 'text', max: 60, help: tag },
  { key: 'period', label: 'Dates', type: 'text', max: 60, help: 'For example: Jan 2026 - Present' },
  { key: 'place', label: 'Place', type: 'text', max: 80 },
  { key: 'logo_url', label: 'Logo', type: 'image', shape: { ratio: 1, width: 96 }, help: 'Without one, the first two letters of the name are shown.' },
  { key: 'url', label: 'Link', type: 'url', help: 'Their website, or your certificate.' },
  { key: 'points', label: 'Highlights', type: 'lines', max: 600, help: 'One per line. Put ** around words to make them bold.' },
  { key: 'skills', label: 'Skills and technologies', type: 'tags' },
]

export const COLLECTIONS = {
  projects: {
    title: 'Projects', one: 'project', name: 'title',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { key: 'slug', label: 'Web address', type: 'text', max: 80, help: 'The end of the page link, such as my-project. Leave empty to use the title.' },
      { key: 'category', label: 'Category', type: 'text', max: 80, help: 'For example: Realtime / Full-Stack' },
      { key: 'label', label: 'Date or label', type: 'text', max: 60, help: 'Shown at the top right, such as 2026.' },
      { key: 'summary', label: 'Summary', type: 'area', max: 400, help: 'One or two sentences. Also used in search results and link previews.' },
      { key: 'cover_url', label: 'Cover image', type: 'image' },
      { key: 'media', label: 'Images and videos', type: 'media' },
      { key: 'flow', label: 'How it works', type: 'flow', help: 'Up to four steps, shown as linked boxes.' },
      { key: 'points', label: 'Highlights', type: 'lines', max: 600, help: 'One per line. Three looks best on the home page.' },
      { key: 'body', label: 'Full write-up', type: 'area', max: 20000, help: 'Leave a blank line between paragraphs. Start a line with ## for a heading or - for a list. **bold** and [text](https://link) also work.' },
      { key: 'tech', label: 'Technologies', type: 'tags' },
      { key: 'source_url', label: 'Source code link', type: 'url' },
      { key: 'live_url', label: 'Live site link', type: 'url' },
    ],
  },
  experience: { title: 'Experience', one: 'job', name: 'org', fields: entry('Company', 'For example: Internship, Full-time') },
  courses: { title: 'Courses', one: 'course', name: 'org', fields: entry('College or course', 'For example: Degree, Certificate') },
  skills: {
    title: 'Skills', one: 'skill', name: 'name',
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, max: 60 },
      { key: 'icon', label: 'Icon', type: 'icon', options: SKILL_ICONS },
    ],
  },
  socials: {
    title: 'Links', one: 'link', name: 'label',
    fields: [
      { key: 'label', label: 'Label', type: 'text', required: true, max: 40 },
      { key: 'icon', label: 'Icon', type: 'icon', options: SOCIAL_ICONS },
      { key: 'url', label: 'Address', type: 'url', required: true, help: 'A full link, or an email address.' },
    ],
  },
} satisfies Record<string, { title: string; one: string; name: string; fields: Field[] }>

export type Table = keyof typeof COLLECTIONS
export const isTable = (t: string): t is Table => Object.hasOwn(COLLECTIONS, t)
export const fieldsOf = (t: Table): Field[] => COLLECTIONS[t].fields

export const PROFILE_FIELDS: Field[] = [
  { key: 'name', label: 'Name', type: 'text', required: true, max: 80 },
  { key: 'initials', label: 'Initials', type: 'text', max: 3, help: 'Shown when there is no photo.' },
  { key: 'photo_url', label: 'Photo', type: 'image', shape: { ratio: 1, width: 246 } },
  { key: 'banner_url', label: 'Banner', type: 'image', shape: { ratio: 3, width: 960 }, help: 'Wide images work best. Without one, the snowy mountains are shown.' },
  { key: 'roles', label: 'Roles', type: 'tags', help: 'These take turns under your name.' },
  { key: 'place', label: 'Place', type: 'text', max: 80 },
  { key: 'time_zone', label: 'Time zone', type: 'text', max: 60, help: 'For example: Asia/Kolkata. Leave empty to show each visitor their own time.' },
  { key: 'bio', label: 'Short bio', type: 'lines', max: 400, help: 'One point per line.' },
  { key: 'aside', label: 'Handwritten note', type: 'text', max: 40, help: 'Shown beside the banner on wide screens.' },
  { key: 'resume_url', label: 'Resume', type: 'pdf', help: 'Adds a Resume button next to your links.' },
  { key: 'github', label: 'GitHub username', type: 'text', max: 39, help: 'Turns on your commit chart.' },
  { key: 'quote', label: 'Quote', type: 'area', max: 300 },
  { key: 'quote_by', label: 'Who said it', type: 'text', max: 80 },
  { key: 'seo_description', label: 'Description for Google', type: 'area', max: 300 },
  { key: 'show_contact', label: 'Show the contact form', type: 'check' },
]

/* ---------------------------------------------------------------- checks on saving */

export const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '')

/** Returns a safe link, or null when it is not one. Accepts bare domains and email addresses. */
export function cleanUrl(input: string): string | null {
  const s = input.trim()
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(s)) return 'mailto:' + s
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s)
    if (u.protocol === 'mailto:') return u.href
    return (u.protocol === 'https:' || u.protocol === 'http:') && /\.|^localhost$|^127\./.test(u.hostname) ? u.href : null
  } catch {
    return null
  }
}

export type Errors = Record<string, string>

/** Keeps only known fields, in the right shape. Anything else that was sent is dropped. */
export function clean(fields: Field[], input: Record<string, unknown>) {
  const data: Record<string, unknown> = {}
  const errors: Errors = {}
  const str = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim() : '')
  const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : [])
  for (const f of fields) {
    const v = input[f.key]
    const max = f.max ?? 2000
    if (f.type === 'check') data[f.key] = v === true
    else if (f.type === 'lines' || f.type === 'tags') {
      const a = list(v)
      const each = f.type === 'tags' ? 60 : max
      if (a.length > 40) errors[f.key] = 'Use 40 or fewer.'
      else if (a.some(x => x.length > each)) errors[f.key] = `Keep each one under ${each} characters.`
      data[f.key] = a
    } else if (f.type === 'flow') {
      data[f.key] = (Array.isArray(v) ? v : []).map(x => ({ k: str(x?.k).slice(0, 24), v: str(x?.v).slice(0, 24) })).filter(x => x.v).slice(0, 4)
    } else if (f.type === 'media') {
      const out = []
      for (const m of (Array.isArray(v) ? v : []).slice(0, 40)) {
        const url = cleanUrl(str(m?.url))
        const type = m?.type
        if (!url || !/^https?:/.test(url) || !['image', 'video', 'embed'].includes(type)) errors[f.key] = 'One of these links is not valid.'
        else if (type === 'embed' && !videoFrom(url)) errors[f.key] = 'Video links must be from YouTube or Vimeo.'
        else out.push({ type, url, caption: str(m?.caption).slice(0, 200) })
      }
      data[f.key] = out
    } else {
      let s = str(v)
      if (f.required && !s) errors[f.key] = 'This is needed.'
      else if (s.length > max) errors[f.key] = `Keep this under ${max} characters.`
      else if (s && (f.type === 'url' || f.type === 'image' || f.type === 'pdf')) {
        const u = cleanUrl(s)
        if (!u || (f.type !== 'url' && !/^https?:/.test(u))) errors[f.key] = 'This does not look like a valid link.'
        else s = u
      } else if (s && f.type === 'icon' && !f.options!.some(o => o[0] === s)) errors[f.key] = 'Pick an icon from the list.'
      data[f.key] = s
    }
  }
  if (fields === PROFILE_FIELDS) {
    const tz = data.time_zone as string
    if (tz) try { new Intl.DateTimeFormat('en', { timeZone: tz }) } catch { errors.time_zone = 'Not a known time zone. Try one like Asia/Kolkata.' }
    data.github = (data.github as string).replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '').replace(/^@|\/.*$/g, '')
    if (data.github && !/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(data.github as string)) errors.github = 'Enter only your GitHub username.'
  }
  if (fields === COLLECTIONS.projects.fields && !errors.title) {
    data.slug = slugify((data.slug as string) || (data.title as string))
    if (!data.slug) errors.slug = 'Use letters or numbers from the English alphabet.'
  }
  return { data, errors }
}
