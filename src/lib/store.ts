// Stockage local des données, avec synchronisation optionnelle vers Supabase.
// Chaque donnée est un « enregistrement » : { id, kind, data, updatedAt }.
// Règle de fusion : l'enregistrement le plus récent gagne.
import { useSyncExternalStore } from 'react'
import { DEFAULT_SETTINGS, mondayOf, toIso, type Overrides, type PlannedItem, type Settings } from './plan'

export interface Rec<T = unknown> {
  id: string
  kind: string
  data: T
  updatedAt: string
  dirty?: boolean
  deleted?: boolean
}

export interface SetEntry { w: number | null; r: number | null; done: boolean }

export interface Log {
  profileId: string
  week: number
  sessionKey: string
  kind: 'strength' | 'cardio' | 'home'
  title: string
  /** Date de la séance (AAAA-MM-JJ). */
  date: string
  finished: boolean
  sets: Record<string, SetEntry[]>
  cardio?: { modeId: string; minutes: number | null; km: number | null; effort: number | null }
  stretched?: boolean
  note?: string
  /** Copie du programme au moment de la fin de séance. Elle garde l'historique lisible si les réglages changent. */
  plan?: { focus: string; items: PlannedItem[]; stretches: string[] }
}

const KEY = 'tygri:v1'
const PROFILE_KEY = 'tygri:profil'

type State = Record<string, Rec>

function load(): State {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

let state: State = load()
let version = 0
const listeners = new Set<() => void>()
const changeHooks = new Set<() => void>()

function commit(local: boolean) {
  version++
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* stockage plein ou bloqué */ }
  listeners.forEach((l) => l())
  if (local) changeHooks.forEach((h) => h())
}

export const onLocalChange = (fn: () => void) => { changeHooks.add(fn) }

export function put<T>(id: string, kind: string, data: T) {
  state = { ...state, [id]: { id, kind, data, updatedAt: new Date().toISOString(), dirty: true } }
  commit(true)
}

export function remove(id: string) {
  const r = state[id]
  if (!r) return
  state = { ...state, [id]: { ...r, deleted: true, dirty: true, updatedAt: new Date().toISOString() } }
  commit(true)
}

export const getAll = () => Object.values(state)
export const dirtyRecords = () => getAll().filter((r) => r.dirty)

/** Fusionne des enregistrements distants. Le plus récent gagne. */
export function mergeRemote(remote: Rec[]) {
  let changed = false
  const next = { ...state }
  for (const r of remote) {
    const local = next[r.id]
    if (!local || Date.parse(r.updatedAt) > Date.parse(local.updatedAt)) {
      next[r.id] = { ...r, dirty: false }
      changed = true
    }
  }
  if (changed) { state = next; commit(false) }
}

/** Marque des enregistrements comme envoyés, sauf s'ils ont changé depuis l'envoi. */
export function markClean(sent: Rec[]) {
  const next = { ...state }
  for (const r of sent) if (next[r.id]?.updatedAt === r.updatedAt) next[r.id] = { ...next[r.id], dirty: false }
  state = next
  commit(false)
}

export function replaceAll(records: Rec[]) {
  state = Object.fromEntries(records.map((r) => [r.id, { ...r, dirty: true }]))
  commit(true)
}

// ---- Accès pour React ----

function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } }
export function useStore(): number { return useSyncExternalStore(subscribe, () => version) }

const live = <T,>(id: string): T | undefined => {
  const r = state[id]
  return r && !r.deleted ? (r.data as T) : undefined
}

export function getSettings(): Settings {
  const s = live<Partial<Settings>>('settings')
  return { ...DEFAULT_SETTINGS, startDate: mondayOf(toIso(new Date())), ...s }
}
export const hasSettings = () => !!live('settings')
export const saveSettings = (s: Settings) => put('settings', 'settings', s)

export function getOverrides(): Overrides {
  const o: Overrides = {}
  for (const r of getAll()) if (r.kind === 'override' && !r.deleted) o[r.id] = r.data as string
  return o
}
export const setOverride = (key: string, exerciseId: string) => put(key, 'override', exerciseId)

export const logId = (profileId: string, week: number, sessionKey: string) => `log:${profileId}:${week}:${sessionKey}`
export const getLog = (profileId: string, week: number, sessionKey: string) => live<Log>(logId(profileId, week, sessionKey))
export const saveLog = (log: Log) => put(logId(log.profileId, log.week, log.sessionKey), 'log', log)
export const deleteLog = (log: Log) => remove(logId(log.profileId, log.week, log.sessionKey))

export function logsOf(profileId: string): Log[] {
  return getAll()
    .filter((r) => r.kind === 'log' && !r.deleted && (r.data as Log).profileId === profileId)
    .map((r) => r.data as Log)
    .sort((a, b) => a.date.localeCompare(b.date) || a.week - b.week)
}

export const getVideo = (exerciseId: string) => live<string>(`vid:${exerciseId}`)
export const setVideo = (exerciseId: string, url: string) =>
  url ? put(`vid:${exerciseId}`, 'video', url) : remove(`vid:${exerciseId}`)

// ---- Profil actif (propre à chaque téléphone, non synchronisé) ----

export function getProfileId(): string {
  const s = getSettings()
  const saved = localStorage.getItem(PROFILE_KEY)
  return s.profiles.some((p) => p.id === saved) ? saved! : s.profiles[0].id
}
export function setProfileId(id: string) {
  localStorage.setItem(PROFILE_KEY, id)
  version++
  listeners.forEach((l) => l())
}

// ---- Minuteurs de repos : 1 par profil, propres à ce téléphone ----

const REST_KEY = 'tygri:repos'
let rests: Record<string, number> = (() => { try { return JSON.parse(localStorage.getItem(REST_KEY) ?? '{}') } catch { return {} } })()
export const getRest = (profileId: string): number | null => rests[profileId] ?? null
export function setRest(profileId: string, until: number | null) {
  rests = { ...rests }
  if (until) rests[profileId] = until
  else delete rests[profileId]
  try { localStorage.setItem(REST_KEY, JSON.stringify(rests)) } catch { /* stockage bloqué */ }
  version++
  listeners.forEach((l) => l())
}

// ---- Historique d'un exercice ----

export interface HistoryPoint { date: string; sets: SetEntry[]; best: number; top: number; volume: number }

/** Estimation de la charge maximale sur 1 répétition (formule d'Epley). */
export const oneRm = (w: number, r: number) => (r <= 1 ? w : w * (1 + r / 30))

export function historyOf(profileId: string, exerciseId: string): HistoryPoint[] {
  const out: HistoryPoint[] = []
  for (const log of logsOf(profileId)) {
    const sets = (log.sets[exerciseId] ?? []).filter((s) => s.done && s.r)
    if (!sets.length) continue
    out.push({
      date: log.date,
      sets,
      best: Math.max(...sets.map((s) => (s.w ? oneRm(s.w, s.r!) : s.r!))),
      top: Math.max(...sets.map((s) => s.w ?? 0)),
      volume: sets.reduce((a, s) => a + (s.w ?? 0) * s.r!, 0),
    })
  }
  return out
}

/** Dernière performance avant une séance donnée. */
export function lastPerformance(profileId: string, exerciseId: string, exclude: { week: number; sessionKey: string }) {
  const logs = logsOf(profileId).filter((l) => !(l.week === exclude.week && l.sessionKey === exclude.sessionKey))
  for (let i = logs.length - 1; i >= 0; i--) {
    const sets = (logs[i].sets[exerciseId] ?? []).filter((s) => s.done && s.r)
    if (sets.length) return { date: logs[i].date, sets }
  }
  return undefined
}

/** Conseil de charge : montez la charge quand toutes les séries atteignent le haut de la fourchette. */
export function suggestion(last: { sets: SetEntry[] } | undefined, repMax: number, plannedSets: number, timed: boolean): string | undefined {
  if (!last) return undefined
  const allTop = last.sets.length >= plannedSets && last.sets.every((s) => (s.r ?? 0) >= repMax)
  const w = Math.max(...last.sets.map((s) => s.w ?? 0))
  if (timed) return allTop ? 'Objectif atteint. Ajoutez 10 s ou prenez une variante plus difficile.' : undefined
  if (!w) return allTop ? 'Objectif atteint. Ajoutez 1 à 2 répétitions par série.' : undefined
  const step = w >= 40 ? 2.5 : w >= 10 ? 1 : 0.5
  return allTop ? `Objectif atteint. Essayez ${fmt(w + step)} kg.` : `Gardez ${fmt(w)} kg et ajoutez des répétitions.`
}

export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',')
