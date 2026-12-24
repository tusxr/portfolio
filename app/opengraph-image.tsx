import { ImageResponse } from 'next/og'
import { getSite } from '@/lib/content'

export const revalidate = 3600
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Portfolio'

/** The picture shown when a link to the site is shared. */
export default async function Image() {
  const { profile: p } = await getSite()
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 80, color: '#fafafa', background: 'linear-gradient(#1c2b43, #5b5877 45%, #000 92%)' }}>
      <div style={{ fontSize: 92, letterSpacing: -3 }}>{p.name}</div>
      <div style={{ fontSize: 38, color: '#c9c9d1', marginTop: 12 }}>{p.roles.join('  ·  ')}</div>
    </div>, size)
}
