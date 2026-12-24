import type { Metadata } from 'next'
import './admin.css'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }

// Never prerender or cache anything behind the login.
export const dynamic = 'force-dynamic'

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="adm">{children}</div>
}
