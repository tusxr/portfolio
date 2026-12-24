import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/admin/login-form'
import { configured, signedIn } from '@/lib/supabase'

export default async function Login({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  if (!configured) {
    return (
      <main className="gate">
        <h1 className="plain">Connect Supabase first</h1>
        <p>Your content, images and login live there. The full steps are in <b>README.md</b>.</p>
        <ol>
          <li>In your Supabase project, open <b>Authentication, Users</b> and add yourself as a user.</li>
          <li>Open <b>SQL Editor</b>, paste everything from <b>supabase/setup.sql</b> and run it.</li>
          <li>Copy <b>.env.example</b> to <b>.env.local</b> and fill in the project address and publishable key.</li>
          <li>Restart the site and come back to this page.</li>
        </ol>
      </main>
    )
  }
  const { denied } = await searchParams
  const db = await signedIn()
  const { data } = await db.auth.getUser()
  if (data.user && !denied) {
    const { data: ok } = await db.rpc('is_admin')
    if (ok) redirect('/admin')
  }
  return (
    <main className="gate">
      <h1 className="plain">Sign in</h1>
      <LoginForm denied={!!denied} />
    </main>
  )
}
