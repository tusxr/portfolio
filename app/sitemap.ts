import type { MetadataRoute } from 'next'
import { getSite, siteUrl } from '@/lib/content'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { sample, projects, experience, courses } = await getSite()
  if (sample) return []
  const paths = ['/', projects.length && '/projects', experience.length && '/experience', courses.length && '/courses', ...projects.map(p => `/projects/${p.slug}`)]
  return paths.filter((p): p is string => !!p).map(p => ({ url: new URL(p, siteUrl()).href }))
}
