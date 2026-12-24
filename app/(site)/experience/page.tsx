import type { Metadata } from 'next'
import { Entries, SubPage } from '@/components/ui'
import { getSite } from '@/lib/content'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Experience', alternates: { canonical: '/experience' } }

export default async function Page() {
  const { experience: list } = await getSite()
  return <SubPage title="Experience">{list.length ? <Entries list={list} /> : <p className="note">Nothing here yet.</p>}</SubPage>
}
