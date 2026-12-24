'use client'
import { startUpload } from '@/app/admin/actions'

/** Large photos are shrunk to 2000px WebP first. It saves a lot of the free storage. */
async function shrink(file: File): Promise<File> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file
  try {
    const img = await createImageBitmap(file)
    const scale = Math.min(1, 2000 / Math.max(img.width, img.height))
    if (scale === 1 && file.size < 400_000) return file
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/webp', 0.86))
    return blob && blob.type === 'image/webp' && blob.size < file.size ? new File([blob], file.name, { type: 'image/webp' }) : file
  } catch {
    return file
  }
}

/** Uploads one file and returns its public address. Throws an Error with a message fit to show. */
export async function upload(original: File, progress: (percent: number) => void): Promise<string> {
  const file = await shrink(original)
  const start = await startUpload({ name: file.name, type: file.type, size: file.size })
  if (!start.ok) throw new Error(start.error)
  const body = new FormData()
  body.append('cacheControl', '31536000')
  body.append('', file)
  await new Promise<void>((done, fail) => {
    const x = new XMLHttpRequest()
    x.open('PUT', start.to)
    x.setRequestHeader('apikey', start.key)
    x.upload.onprogress = e => e.lengthComputable && progress(Math.round((e.loaded / e.total) * 100))
    x.onload = () => (x.status < 300 ? done() : fail(new Error(x.status === 413 ? 'Supabase says this file is too large.' : 'The upload failed. Please try again.')))
    x.onerror = () => fail(new Error('The upload was interrupted. Check your connection and try again.'))
    x.send(body)
  })
  return start.url
}
