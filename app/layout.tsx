import type { Metadata } from 'next'
import { Bricolage_Grotesque, Caveat, Doto, Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google'
import { getSite, siteUrl } from '@/lib/content'
import './globals.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--f-dis' })
const body = Inter({ subsets: ['latin'], variable: '--f-body' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--f-mono' })
const led = Doto({ subsets: ['latin'], weight: '900', variable: '--f-led' })
const hand = Caveat({ subsets: ['latin'], variable: '--f-hand', preload: false })
const quote = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--f-quote', preload: false })
const fonts = [display, body, mono, led, hand, quote].map(f => f.variable).join(' ')

export async function generateMetadata(): Promise<Metadata> {
  const { profile: p, sample } = await getSite()
  const description = p.seo_description || p.bio.join(' ') || `${p.name}'s portfolio.`
  return {
    metadataBase: siteUrl(),
    title: { default: p.roles[0] ? `${p.name} · ${p.roles[0]}` : p.name, template: `%s · ${p.name}` },
    description,
    openGraph: { siteName: p.name, type: 'website', description },
    twitter: { card: 'summary_large_image' },
    robots: sample ? { index: false } : undefined,
  }
}

// Runs before the page paints, so the chosen theme never flashes.
const theme = `try{var t=localStorage.getItem('tm-theme')}catch(e){}document.documentElement.dataset.theme=t==='light'?'light':'dark'`

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts} data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>{children}</body>
    </html>
  )
}
