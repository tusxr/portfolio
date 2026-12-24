export type Profile = {
  name: string; initials: string; aside: string; roles: string[]; place: string; time_zone: string; bio: string[]
  photo_url: string; banner_url: string; resume_url: string; github: string; quote: string; quote_by: string
  seo_description: string; show_contact: boolean
}
type Row = { id: number; published: boolean; position: number }
export type Social = Row & { label: string; icon: string; url: string }
export type Skill = Row & { name: string; icon: string }
export type Entry = Row & {
  org: string; logo_url: string; url: string; role: string; tag: string; period: string; place: string
  points: string[]; skills: string[]
}
export type Step = { k: string; v: string }
export type Media = { type: 'image' | 'video' | 'embed'; url: string; caption: string }
export type Project = Row & {
  slug: string; title: string; category: string; label: string; summary: string; cover_url: string
  flow: Step[]; points: string[]; tech: string[]; body: string; media: Media[]; source_url: string; live_url: string
}
export type Message = { id: number; name: string; email: string; body: string; read: boolean; created_at: string }
export type Site = {
  sample: boolean; profile: Profile; socials: Social[]; skills: Skill[]
  experience: Entry[]; courses: Entry[]; projects: Project[]
}
