'use client'

export default function PanelError({ reset }: { reset: () => void }) {
  return <div><h1 className="plain">This page could not load</h1><p className="intro">Your Supabase project may be paused or offline. Open the Supabase dashboard to check, then try again.</p><button className="b go" onClick={reset}>Try again</button></div>
}
