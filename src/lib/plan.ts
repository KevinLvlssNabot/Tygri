// Générateur de programme.
// Le programme est calculé à partir des réglages et du numéro de semaine.
// Deux téléphones avec les mêmes réglages obtiennent donc le même programme.
import { byPattern, EX, type Pattern } from '../data/exercises'

export interface Profile {
  id: string
  name: string
  /** Nombre de séances maison (poids du corps) par semaine. */
  homeSessions: number
  /** Thèmes de la séance maison. Absent : abdominaux. */
  homeFocus?: HomeFocus[]
}

export type HomeFocus = 'abdos' | 'full' | 'haut' | 'bas' | 'cardio'
export const HOME_FOCUS: { id: HomeFocus; label: string }[] = [
  { id: 'abdos', label: 'Abdos' },
  { id: 'full', label: 'Corps entier' },
  { id: 'haut', label: 'Haut du corps' },
  { id: 'bas', label: 'Bas du corps' },
  { id: 'cardio', label: 'Cardio' },
]
export const homeFocusOf = (p?: Profile): HomeFocus[] => (p?.homeFocus?.length ? p.homeFocus : ['abdos'])

export interface Settings {
  /** Lundi de la première semaine (AAAA-MM-JJ). */
  startDate: string
  strengthSessions: number
  cardioSessions: number
  /** Durée d'un bloc en semaines. Les exercices changent à chaque bloc. */
  blockWeeks: number
  profiles: Profile[]
}

export interface PlannedItem {
  slot: number
  /** Famille d'exercices : sert au choix et au remplacement. */
  pool: PoolKey
  /** Clé d'enregistrement d'un remplacement. */
  overrideKey: string
  exerciseId: string
  sets: number
  repMin: number
  repMax: number
  rest: number
}

export interface CardioPlan {
  title: string
  modeId: string
  minutes: number
  steps: string[]
}

export interface PlannedSession {
  key: string
  kind: 'strength' | 'cardio' | 'home'
  title: string
  focus: string
  items: PlannedItem[]
  cardio?: CardioPlan
  stretches: string[]
}

export type Overrides = Record<string, string>

type Tier = 'main' | 'second' | 'iso' | 'core'
/** Familles composées : elles regroupent des exercices de plusieurs familles du catalogue. */
const MIXED = {
  absStatic: ['Plank', 'Side_Bridge', 'Dead_Bug', 'Superman'],
  absLow: [...byPattern('bwAbsLow').map((e) => e.id), 'Reverse_Crunch'],
  absRot: [...byPattern('bwObliques').map((e) => e.id), 'Russian_Twist'],
}
export type PoolKey = Pattern | keyof typeof MIXED
type Slot = [PoolKey, Tier]

const TIERS: Record<Tier, Pick<PlannedItem, 'sets' | 'repMin' | 'repMax' | 'rest'>> = {
  main: { sets: 4, repMin: 6, repMax: 10, rest: 120 },
  second: { sets: 3, repMin: 8, repMax: 12, rest: 90 },
  iso: { sets: 3, repMin: 10, repMax: 15, rest: 60 },
  core: { sets: 3, repMin: 12, repMax: 20, rest: 45 },
}

interface Template { title: string; focus: string; zone: string[]; slots: Slot[] }

const FULL_A: Template = { title: 'Corps entier A', focus: 'Squat, pectoraux, dos', zone: ['jambes', 'haut', 'dos'],
  slots: [['squat', 'main'], ['pushH', 'main'], ['pullH', 'second'], ['hamIso', 'iso'], ['lateral', 'iso'], ['biceps', 'iso'], ['core', 'core']] }
const FULL_B: Template = { title: 'Corps entier B', focus: 'Chaîne postérieure, épaules, dos', zone: ['jambes', 'haut', 'dos'],
  slots: [['hinge', 'main'], ['pushIncline', 'main'], ['pullV', 'second'], ['lunge', 'second'], ['rearDelt', 'iso'], ['triceps', 'iso'], ['core', 'core']] }
const PUSH: Template = { title: 'Poussée', focus: 'Pectoraux, épaules, triceps', zone: ['haut'],
  slots: [['pushH', 'main'], ['pushV', 'main'], ['pushIncline', 'second'], ['lateral', 'iso'], ['chestIso', 'iso'], ['triceps', 'iso']] }
const PULL: Template = { title: 'Tirage', focus: 'Dos, biceps, abdominaux', zone: ['haut', 'dos'],
  slots: [['pullV', 'main'], ['pullH', 'main'], ['rearDelt', 'iso'], ['biceps', 'iso'], ['biceps', 'iso'], ['core', 'core']] }
const LEGS: Template = { title: 'Jambes', focus: 'Quadriceps, ischio-jambiers, fessiers', zone: ['jambes'],
  slots: [['squat', 'main'], ['hinge', 'main'], ['lunge', 'second'], ['quadIso', 'iso'], ['hamIso', 'iso'], ['calves', 'iso']] }
const UPPER_A: Template = { title: 'Haut du corps A', focus: 'Pectoraux, dos, bras', zone: ['haut', 'dos'],
  slots: [['pushH', 'main'], ['pullH', 'main'], ['pushV', 'second'], ['pullV', 'second'], ['lateral', 'iso'], ['biceps', 'iso'], ['triceps', 'iso']] }
const UPPER_B: Template = { title: 'Haut du corps B', focus: 'Dos, pectoraux, épaules', zone: ['haut', 'dos'],
  slots: [['pullV', 'main'], ['pushIncline', 'main'], ['pullH', 'second'], ['chestIso', 'iso'], ['rearDelt', 'iso'], ['triceps', 'iso'], ['biceps', 'iso']] }
const LOWER_A: Template = { title: 'Bas du corps A', focus: 'Quadriceps, abdominaux', zone: ['jambes'],
  slots: [['squat', 'main'], ['hinge', 'second'], ['lunge', 'second'], ['hamIso', 'iso'], ['calves', 'iso'], ['core', 'core']] }
const LOWER_B: Template = { title: 'Bas du corps B', focus: 'Fessiers, ischio-jambiers', zone: ['jambes'],
  slots: [['hinge', 'main'], ['squat', 'second'], ['glute', 'second'], ['quadIso', 'iso'], ['calves', 'iso'], ['core', 'core']] }

const SPLITS: Record<number, Template[]> = {
  1: [FULL_A],
  2: [FULL_A, FULL_B],
  3: [PUSH, PULL, LEGS],
  4: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
  5: [PUSH, PULL, LEGS, UPPER_B, LOWER_B],
  6: [PUSH, PULL, LEGS, UPPER_A, LOWER_B, FULL_B],
}

const HOME: Record<HomeFocus, { focus: string; zone: string[]; slots: Slot[] }> = {
  abdos: { focus: 'Abdominaux', zone: ['dos'],
    slots: [['bwCore', 'core'], ['absLow', 'core'], ['absRot', 'core'], ['absStatic', 'core'], ['bwCore', 'core'], ['absLow', 'core'], ['absRot', 'core'], ['absStatic', 'core']] },
  full: { focus: 'Corps entier', zone: ['jambes', 'haut', 'dos'],
    slots: [['bwLegs', 'second'], ['bwPush', 'second'], ['bwGlute', 'second'], ['bwPull', 'second'], ['bwLegs', 'second'], ['bwPush', 'second'], ['bwCore', 'core'], ['bwCardio', 'core']] },
  haut: { focus: 'Haut du corps', zone: ['haut'],
    slots: [['bwPush', 'second'], ['bwPull', 'second'], ['bwPush', 'second'], ['bwPull', 'second'], ['bwPush', 'second'], ['absStatic', 'core']] },
  bas: { focus: 'Bas du corps', zone: ['jambes'],
    slots: [['bwLegs', 'second'], ['bwGlute', 'second'], ['bwLegs', 'second'], ['bwGlute', 'second'], ['bwLegs', 'second'], ['bwCardio', 'core']] },
  cardio: { focus: 'Cardio', zone: ['jambes', 'dos'],
    slots: [['bwCardio', 'core'], ['bwLegs', 'second'], ['bwCardio', 'core'], ['bwPush', 'second'], ['bwCardio', 'core'], ['bwCore', 'core'], ['bwCardio', 'core']] },
}

/** Séance maison : 1 thème donne la séance complète du thème. Plusieurs thèmes se partagent 8 exercices. */
function homeTemplate(focus: HomeFocus[]): Template {
  const per = focus.length === 1 ? 8 : Math.ceil(8 / focus.length)
  return {
    title: 'Séance maison',
    focus: focus.map((f) => HOME[f].focus).join(' + '),
    zone: [...new Set(focus.flatMap((f) => HOME[f].zone))],
    slots: focus.flatMap((f) => HOME[f].slots.slice(0, per)),
  }
}

const CARDIO: Omit<CardioPlan, 'modeId'>[] = [
  { title: 'Intervalles courts', minutes: 30, steps: ['5 min : échauffement facile', '8 fois : 1 min rapide, puis 1 min 30 lente', '5 min : retour au calme'] },
  { title: 'Endurance', minutes: 40, steps: ['5 min : échauffement facile', '30 min : allure constante. Vous pouvez encore parler.', '5 min : retour au calme'] },
  { title: 'Pyramide', minutes: 32, steps: ['5 min : échauffement facile', 'Rapide 1, 2, 3, 4, 3, 2, 1 min. Récupérez 1 min entre les efforts.', '5 min : retour au calme'] },
  { title: 'Intervalles longs', minutes: 34, steps: ['5 min : échauffement facile', '4 fois : 4 min soutenues, puis 2 min lentes', '5 min : retour au calme'] },
]
const CARDIO_MODES = ['Rowing_Stationary', 'Running_Treadmill', 'Bicycling_Stationary', 'Elliptical_Trainer', 'Stairmaster']

export const DEFAULT_SETTINGS: Settings = {
  startDate: '',
  strengthSessions: 3,
  cardioSessions: 1,
  blockWeeks: 4,
  profiles: [
    { id: 'p1', name: 'Kevin', homeSessions: 1 },
    { id: 'p2', name: 'Profil 2', homeSessions: 0 },
  ],
}

// ---- Dates ----

const DAY = 86_400_000
const parse = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) }
export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function mondayOf(iso: string): string {
  const t = parse(iso)
  const dow = (new Date(t).getUTCDay() + 6) % 7
  return new Date(t - dow * DAY).toISOString().slice(0, 10)
}
export const weekIndexOf = (s: Settings, iso: string) =>
  Math.max(0, Math.round((parse(mondayOf(iso)) - parse(mondayOf(s.startDate))) / (7 * DAY)))
export const weekStart = (s: Settings, week: number) =>
  new Date(parse(mondayOf(s.startDate)) + week * 7 * DAY).toISOString().slice(0, 10)
export const blockOf = (s: Settings, week: number) => Math.floor(week / s.blockWeeks)

// ---- Choix des exercices ----

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/** Ordre fixe et mélangé des exercices d'une famille. */
function pool(key: PoolKey): string[] {
  const ids = key in MIXED ? MIXED[key as keyof typeof MIXED] : byPattern(key as Pattern).map((e) => e.id)
  return [...ids].sort((a, b) => hash(a + key) - hash(b + key))
}

export const overrideKey = (block: number, sessionKey: string, slot: number, profileId?: string) =>
  `ov:${profileId ? profileId + ':' : ''}${block}:${sessionKey}:${slot}`

function build(t: Template, key: string, kind: 'strength' | 'home', block: number, used: Map<PoolKey, number>,
  overrides: Overrides, ovBase = key, profileId?: string): PlannedSession {
  const taken = new Set<string>()
  const items = t.slots.map(([pattern, tier], slot): PlannedItem => {
    const p = pool(pattern)
    const n = used.get(pattern) ?? 0
    used.set(pattern, n + 1)
    // Rotation : chaque bloc décale le choix. Deux blocs consécutifs sont donc différents.
    const stride = p.length % 2 ? 2 : 1
    const at = block * stride + n
    let exerciseId = p[at % p.length]
    for (let i = 1; taken.has(exerciseId) && i < p.length; i++) exerciseId = p[(at + i) % p.length]
    const ovKey = overrideKey(block, ovBase, slot, profileId)
    const swapped = overrides[ovKey]
    if (swapped && EX[swapped]) exerciseId = swapped
    taken.add(exerciseId)
    const base = TIERS[tier]
    const timed = EX[exerciseId].unit === 's'
    return { slot, pool: pattern, overrideKey: ovKey, exerciseId, ...base, ...(timed ? { repMin: 30, repMax: 60 } : {}) }
  })
  return { key, kind, title: t.title, focus: t.focus, items, stretches: stretchesFor(t.zone, block + hash(key)) }
}

function stretchesFor(zones: string[], seed: number): string[] {
  const all = byPattern('stretch')
  const picked: string[] = []
  const perZone = zones.length === 1 ? 4 : 2
  for (const z of zones) {
    const list = all.filter((e) => e.zone === z)
    for (let i = 0; i < Math.min(perZone, list.length); i++) picked.push(list[(seed + i) % list.length].id)
  }
  return picked
}

/** Programme d'une semaine pour un profil. */
export function weekPlan(s: Settings, week: number, overrides: Overrides, profileId: string): PlannedSession[] {
  const block = blockOf(s, week)
  const out: PlannedSession[] = []
  const used = new Map<PoolKey, number>()
  const split = SPLITS[Math.min(6, Math.max(0, s.strengthSessions))] ?? []
  split.forEach((t, i) => out.push(build(t, `s${i + 1}`, 'strength', block, used, overrides)))

  for (let i = 0; i < s.cardioSessions; i++) {
    const n = week + i * 2
    out.push({
      key: `c${i + 1}`, kind: 'cardio', title: 'Cardio', focus: CARDIO[n % CARDIO.length].title, items: [],
      cardio: { ...CARDIO[n % CARDIO.length], modeId: CARDIO_MODES[(week + i) % CARDIO_MODES.length] },
      stretches: stretchesFor(['jambes', 'dos'], n),
    })
  }

  const profile = s.profiles.find((p) => p.id === profileId)
  const focus = homeFocusOf(profile)
  const usedHome = new Map<PoolKey, number>()
  for (let i = 0; i < (profile?.homeSessions ?? 0); i++) {
    const key = `h${i + 1}`
    out.push(build(homeTemplate(focus), key, 'home', block, usedHome, overrides, `${key}@${focus.join('+')}`, profileId))
  }
  return out
}

/** Exercices possibles pour remplacer un exercice (même famille). */
export const alternatives = (item: PlannedItem) => pool(item.pool).filter((id) => id !== item.exerciseId).map((id) => EX[id])
