import Link from 'next/link'

export default function NotFound() {
  return <main className="lost"><h1 className="plain">This page does not exist</h1><p>The link may be old, or the page may not be published yet.</p><Link className="key big" href="/">Go home</Link></main>
}
