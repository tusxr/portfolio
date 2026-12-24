export type Embed = { src: string; poster: string | null; site: 'YouTube' | 'Vimeo' }

/** Turns a YouTube or Vimeo link into its player address. Returns null for anything else. */
export function videoFrom(link: string): Embed | null {
  let u: URL
  try { u = new URL(link) } catch { return null }
  const host = u.hostname.replace(/^(www|m|music)\./, '')
  const parts = u.pathname.split('/').filter(Boolean)
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? parts[0] : ['embed', 'shorts', 'live', 'v'].includes(parts[0]) ? parts[1] : u.searchParams.get('v')
    if (!id || !/^[\w-]{11}$/.test(id)) return null
    return { src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, site: 'YouTube' }
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const i = parts.findIndex(p => /^\d+$/.test(p))
    if (i < 0) return null
    const hash = u.searchParams.get('h') ?? (/^[\da-f]+$/.test(parts[i + 1] ?? '') ? parts[i + 1] : null)
    return { src: `https://player.vimeo.com/video/${parts[i]}?dnt=1${hash ? `&h=${hash}` : ''}`, poster: null, site: 'Vimeo' }
  }
  return null
}
