'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { clean, COLLECTIONS, type Errors, fieldsOf, isTable, PROFILE_FIELDS, slugify } from '@/lib/schema'
import { BUCKET, configured, requireAdmin, signedIn, SUPABASE_KEY } from '@/lib/supabase'
import { MAX_BYTES, UPLOAD_TYPES } from '@/lib/upload'

/* Actions can be called by anyone who finds their address, so each one checks the admin first. */

export type Result = { ok: true; id?: number } | { ok: false; error: string; errors?: Errors }
const refresh = () => revalidatePath('/', 'layout')
const fail = (error: string, errors?: Errors): Result => ({ ok: false, error, errors })
const DB_ERROR = 'Supabase could not save this. Please try again.'
const validId = (id: unknown): id is number => Number.isSafeInteger(id) && (id as number) > 0

export async function login(_: unknown, form: FormData) {
  const email = String(form.get('email') ?? '').trim()
  if (!configured) return { error: 'Supabase is not connected yet.', email }
  const db = await signedIn()
  const { error } = await db.auth.signInWithPassword({ email, password: String(form.get('password') ?? '') })
  if (error) return { error: error.status === 400 ? 'Wrong email or password.' : error.status === 429 ? 'Too many tries. Wait a minute and try again.' : 'Could not reach Supabase. Check that the project is not paused.', email }
  const { data: ok } = await db.rpc('is_admin')
  if (!ok) { await db.auth.signOut(); return { error: 'That account is not the admin of this site.', email } }
  redirect('/admin')
}

export async function logout() {
  if (configured) await (await signedIn()).auth.signOut({ scope: 'local' })
  redirect('/admin/login')
}

export async function saveProfile(input: Record<string, unknown>): Promise<Result> {
  const db = await requireAdmin()
  const { data, errors } = clean(PROFILE_FIELDS, input ?? {})
  if (Object.keys(errors).length) return fail('Some fields need a look.', errors)
  const { error } = await db.from('profile').upsert({ id: 1, ...data })
  if (error) return fail(DB_ERROR)
  refresh()
  return { ok: true }
}

export async function saveItem(table: string, id: number | null, input: Record<string, unknown>, published: boolean): Promise<Result> {
  const db = await requireAdmin()
  if (!isTable(table) || (id !== null && !validId(id))) return fail('Unknown item.')
  const { data, errors } = clean(fieldsOf(table), input ?? {})
  if (Object.keys(errors).length) return fail('Some fields need a look.', errors)
  const row: Record<string, unknown> = { ...data, published: published === true }
  if (id === null) {
    const { data: last } = await db.from(table).select('position').order('position', { ascending: false }).limit(1)
    row.position = (last?.[0]?.position ?? 0) + 1
  }
  const { data: saved, error } = id === null
    ? await db.from(table).insert(row).select('id')
    : await db.from(table).update(row).eq('id', id).select('id')
  if (error) return error.code === '23505' ? fail('Some fields need a look.', { slug: 'Another project already uses this web address.' }) : fail(DB_ERROR)
  if (!saved.length) return fail(`This ${COLLECTIONS[table].one} no longer exists.`)
  refresh()
  return { ok: true, id: saved[0].id }
}

export async function setPublished(table: string, id: number, published: boolean): Promise<Result> {
  const db = await requireAdmin()
  if (!isTable(table) || !validId(id)) return fail('Unknown item.')
  const { error } = await db.from(table).update({ published: published === true }).eq('id', id)
  if (error) return fail(DB_ERROR)
  refresh()
  return { ok: true }
}

export async function moveItem(table: string, id: number, by: 1 | -1): Promise<Result> {
  const db = await requireAdmin()
  if (!isTable(table) || !validId(id) || (by !== 1 && by !== -1)) return fail('Unknown item.')
  const { data, error } = await db.from(table).select('id, position').order('position').order('id')
  if (error) return fail(DB_ERROR)
  const from = data.findIndex(r => r.id === id), to = from + by
  if (from < 0 || to < 0 || to >= data.length) return { ok: true }
  ;[data[from], data[to]] = [data[to], data[from]]
  const done = await Promise.all(data.flatMap((r, i) => (r.position === i + 1 ? [] : [db.from(table).update({ position: i + 1 }).eq('id', r.id)])))
  if (done.some(d => d.error)) return fail(DB_ERROR)
  refresh()
  return { ok: true }
}

export async function deleteItem(table: string, id: number): Promise<Result> {
  const db = await requireAdmin()
  if (!(isTable(table) || table === 'messages') || !validId(id)) return fail('Unknown item.')
  const { error } = await db.from(table).delete().eq('id', id)
  if (error) return fail(DB_ERROR)
  refresh()
  return { ok: true }
}

export async function markRead(id: number, read: boolean): Promise<Result> {
  const db = await requireAdmin()
  if (!validId(id)) return fail('Unknown message.')
  const { error } = await db.from('messages').update({ read: read === true }).eq('id', id)
  if (error) return fail(DB_ERROR)
  revalidatePath('/admin', 'layout')
  return { ok: true }
}

/** Gives the browser a one-time address to send a file straight to Supabase, so large videos never pass through this server. */
export async function startUpload(file: { name: string; type: string; size: number }): Promise<{ ok: true; to: string; key: string; url: string } | { ok: false; error: string }> {
  const db = await requireAdmin()
  const ext = Object.hasOwn(UPLOAD_TYPES, file?.type) ? UPLOAD_TYPES[file.type] : null
  if (!ext) return { ok: false, error: 'Use a JPG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV or PDF file.' }
  if (!(file.size > 0) || file.size > MAX_BYTES) return { ok: false, error: 'Files can be up to 50 MB. Put longer videos on YouTube and add the link.' }
  const path = `${slugify(String(file.name).replace(/\.[^.]*$/, '')).slice(0, 50) || 'file'}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const bucket = db.storage.from(BUCKET)
  const { data, error } = await bucket.createSignedUploadUrl(path)
  if (error) return { ok: false, error: 'Supabase did not accept the upload. Check that setup.sql has been run.' }
  return { ok: true, to: data.signedUrl, key: SUPABASE_KEY, url: bucket.getPublicUrl(path).data.publicUrl }
}

export async function deleteFile(name: string): Promise<Result> {
  const db = await requireAdmin()
  if (typeof name !== 'string' || !/^[\w.-]+$/.test(name)) return fail('Unknown file.')
  const { error } = await db.storage.from(BUCKET).remove([name])
  if (error) return fail('This file could not be deleted.')
  revalidatePath('/admin/files')
  return { ok: true }
}
