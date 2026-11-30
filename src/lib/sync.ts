// Synchronisation avec Supabase. Elle est active seulement si les 2 variables
// VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY existent au moment du build.
import type { SupabaseClient } from '@supabase/supabase-js'
import { dirtyRecords, markClean, mergeRemote, onLocalChange, type Rec } from './store'

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const syncConfigured = !!(URL && ANON)

export type SyncStatus = { state: 'off' | 'signedOut' | 'idle' | 'syncing' | 'error'; email?: string; error?: string; last?: string }

let client: SupabaseClient | undefined
let status: SyncStatus = { state: syncConfigured ? 'signedOut' : 'off' }
const listeners = new Set<() => void>()
const setStatus = (s: SyncStatus) => { status = s; listeners.forEach((l) => l()) }

export const getSyncStatus = () => status
export const subscribeSync = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }

async function getClient(): Promise<SupabaseClient> {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(URL!, ANON!)
  }
  return client
}

let running = false
let again = false

export async function syncNow(): Promise<void> {
  if (!syncConfigured) return
  if (running) { again = true; return }
  running = true
  try {
    const sb = await getClient()
    const { data: auth } = await sb.auth.getSession()
    const user = auth.session?.user
    if (!user) { setStatus({ state: 'signedOut' }); return }
    setStatus({ ...status, state: 'syncing', email: user.email })

    // 1. Réception : toutes les lignes, par pages de 1000.
    const remote: Rec[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('records').select('id,kind,data,updated_at,deleted')
        .order('id').range(from, from + 999)
      if (error) throw error
      for (const r of data) remote.push({ id: r.id, kind: r.kind, data: r.data, updatedAt: r.updated_at, deleted: r.deleted })
      if (data.length < 1000) break
    }
    mergeRemote(remote)

    // 2. Envoi des modifications locales.
    const dirty = dirtyRecords()
    if (dirty.length) {
      const { error } = await sb.from('records').upsert(
        dirty.map((r) => ({ user_id: user.id, id: r.id, kind: r.kind, data: r.data, updated_at: r.updatedAt, deleted: !!r.deleted })),
      )
      if (error) throw error
      markClean(dirty)
    }
    setStatus({ state: 'idle', email: user.email, last: new Date().toISOString() })
  } catch (e) {
    setStatus({ ...status, state: 'error', error: e instanceof Error ? e.message : String((e as { message?: string }).message ?? e) })
  } finally {
    running = false
    if (again) { again = false; void syncNow() }
  }
}

export async function signIn(email: string, password: string, create: boolean): Promise<string | undefined> {
  const sb = await getClient()
  const { error } = create
    ? await sb.auth.signUp({ email, password })
    : await sb.auth.signInWithPassword({ email, password })
  if (error) return error.message
  await syncNow()
  if (status.state === 'signedOut') return 'Compte créé. Confirmez votre adresse e-mail, puis connectez-vous.'
}

export async function signOut() {
  const sb = await getClient()
  await sb.auth.signOut()
  setStatus({ state: 'signedOut' })
}

export function startSync() {
  if (!syncConfigured) return
  let timer: ReturnType<typeof setTimeout> | undefined
  onLocalChange(() => { clearTimeout(timer); timer = setTimeout(() => void syncNow(), 1500) })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void syncNow() })
  window.addEventListener('online', () => void syncNow())
  void syncNow()
}
