import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, mondayOf, overrideKey, weekIndexOf, weekPlan, type Settings } from './plan'
import { EX } from '../data/exercises'

const s: Settings = { ...DEFAULT_SETTINGS, startDate: '2026-11-30' }

describe('dates', () => {
  it('trouve le lundi', () => {
    expect(mondayOf('2026-12-06')).toBe('2026-11-30') // dimanche
    expect(mondayOf('2026-11-30')).toBe('2026-11-30')
  })
  it('compte les semaines', () => {
    expect(weekIndexOf(s, '2026-12-06')).toBe(0)
    expect(weekIndexOf(s, '2026-12-07')).toBe(1)
    expect(weekIndexOf(s, '2027-03-29')).toBe(17) // passage à l'heure d'été
  })
})

describe('programme', () => {
  it('contient musculation, cardio et séance maison selon le profil', () => {
    expect(weekPlan(s, 0, {}, 'p1').map((p) => p.key)).toEqual(['s1', 's2', 's3', 'c1', 'h1'])
    expect(weekPlan(s, 0, {}, 'p2').map((p) => p.key)).toEqual(['s1', 's2', 's3', 'c1'])
  })
  it('donne le même programme de salle aux 2 profils', () => {
    const gym = (id: string) => weekPlan(s, 3, {}, id).filter((p) => p.kind !== 'home')
    expect(gym('p1')).toEqual(gym('p2'))
  })
  it('ne répète pas un exercice dans la semaine', () => {
    for (let n = 1; n <= 6; n++) for (let w = 0; w < 40; w += 4) {
      const ids = weekPlan({ ...s, strengthSessions: n }, w, {}, 'p1').filter((p) => p.kind === 'strength').flatMap((p) => p.items.map((i) => i.exerciseId))
      ids.forEach((id) => expect(EX[id]).toBeTruthy())
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('garde les exercices dans un bloc et les change au bloc suivant', () => {
    const ids = (w: number) => weekPlan(s, w, {}, 'p1').flatMap((p) => p.items.map((i) => i.exerciseId))
    expect(ids(1)).toEqual(ids(0))
    expect(ids(3)).toEqual(ids(0))
    const a = ids(0), b = ids(4)
    expect(a.filter((id, i) => id === b[i]).length).toBe(0)
  })
  it('applique un remplacement', () => {
    const base = weekPlan(s, 0, {}, 'p1')[0].items[0]
    const plan = weekPlan(s, 0, { [overrideKey(0, 's1', 0)]: 'Machine_Bench_Press' }, 'p1')
    expect(plan[0].items[0].exerciseId).toBe('Machine_Bench_Press')
    expect(base.exerciseId).not.toBe('')
  })
  it('compose la séance maison selon les thèmes du profil', () => {
    const home = (focus?: ('abdos' | 'haut' | 'bas')[]) =>
      weekPlan({ ...s, profiles: [{ ...s.profiles[0], homeFocus: focus }, s.profiles[1]] }, 0, {}, 'p1').find((p) => p.kind === 'home')!
    expect(home().focus).toBe('Abdominaux')
    expect(home().items).toHaveLength(8)
    expect(home().items.every((i) => /Abdo|Oblique|Lombaires/i.test(EX[i.exerciseId].muscles))).toBe(true)
    const mixed = home(['abdos', 'haut'])
    expect(mixed.focus).toBe('Abdominaux + Haut du corps')
    expect(mixed.items).toHaveLength(8)
    const ids = mixed.items.map((i) => i.exerciseId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(home(['abdos']).items[0].overrideKey).not.toBe(mixed.items[0].overrideKey)
  })
  it('change le cardio chaque semaine', () => {
    const c = (w: number) => weekPlan(s, w, {}, 'p2').find((p) => p.kind === 'cardio')!.cardio!
    expect(c(0).title).not.toBe(c(1).title)
  })
})
