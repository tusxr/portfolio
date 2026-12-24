import type { Metadata } from 'next'
import { Entries, SubPage } from '@/components/ui'
import { getSite } from '@/lib/content'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Courses & Certificates', alternates: { canonical: '/courses' } }

export default async function Page() {
  const { courses: list } = await getSite()
  return <SubPage title="Courses & Certificates">{list.length ? <Entries list={list} /> : <p className="note">Nothing here yet.</p>}</SubPage>
}
