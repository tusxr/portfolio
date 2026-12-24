import { FileRows, type Stored } from '@/components/admin/rows'
import { COLLECTIONS } from '@/lib/schema'
import { BUCKET, requireAdmin } from '@/lib/supabase'
import { size } from '@/lib/upload'

export default async function Files() {
  const db = await requireAdmin()
  const bucket = db.storage.from(BUCKET)
  const [{ data, error }, ...content] = await Promise.all([
    bucket.list('', { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } }),
    ...['profile', ...Object.keys(COLLECTIONS)].map(t => db.from(t).select('*')),
  ])
  // If any content is missing here, a file in use could look unused and be deleted by mistake.
  if (error || content.some(c => c.error)) throw new Error('Could not load your files.')
  const text = JSON.stringify(content.map(c => c.data))
  const rows: Stored[] = data.filter(f => f.id).map(f => ({ name: f.name, url: bucket.getPublicUrl(f.name).data.publicUrl, type: f.metadata?.mimetype ?? '', bytes: f.metadata?.size ?? 0, used: text.includes(`/${f.name}`) }))
  const total = rows.reduce((a, f) => a + f.bytes, 0)
  return (
    <>
      <h1 className="plain">Files</h1>
      <p className="intro">{rows.length ? `${size(total)} used of about 1 GB on the free plan. Delete files you no longer use to free up space.` : 'Images, videos and your resume appear here after you upload them.'}</p>
      <FileRows rows={rows} />
    </>
  )
}
