'use client'
import { useActionState } from 'react'
import { sendMessage } from '@/app/(site)/actions'

export function Contact() {
  const [state, act, busy] = useActionState(sendMessage, null)
  if (state?.ok) return <p className="sent" role="status">Thanks, your message was sent.</p>
  return (
    <form className="write" action={act}>
      <label>Name<input name="name" required maxLength={100} autoComplete="name" defaultValue={state?.values?.name} /></label>
      <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={state?.values?.email} /></label>
      <label className="wide">Message<textarea name="body" required maxLength={4000} rows={5} defaultValue={state?.values?.body} /></label>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="wide end"><button className="key big" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>{state?.error && <p role="alert">{state.error}</p>}</div>
    </form>
  )
}
