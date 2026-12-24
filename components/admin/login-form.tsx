'use client'
import { useActionState } from 'react'
import { login } from '@/app/admin/actions'

export function LoginForm({ denied }: { denied: boolean }) {
  const [state, act, busy] = useActionState(login, denied ? { error: 'That account is not the admin of this site.', email: '' } : null)
  return (
    <form action={act}>
      <label className="f"><span>Email</span><input name="email" type="email" required autoComplete="username" defaultValue={state?.email} /></label>
      <label className="f"><span>Password</span><input name="password" type="password" required autoComplete="current-password" /></label>
      {state?.error && <p className="bad" role="alert">{state.error}</p>}
      <button className="b go" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}
