import { useEffect, useRef, useState } from 'react'
import { imageUrl, type Exercise } from './data/exercises'
import { fmt } from './lib/store'

/** Affiche les 2 images de l'exercice en alternance : position de départ, puis position d'arrivée. */
export function Media({ ex, small }: { ex: Exercise; small?: boolean }) {
  const [frame, setFrame] = useState<0 | 1>(0)
  useEffect(() => {
    if (small) return
    const t = setInterval(() => setFrame((f) => (f ? 0 : 1)), 1100)
    return () => clearInterval(t)
  }, [small])
  if (small) return <img className="thumb" src={imageUrl(ex.id, 0)} alt="" loading="lazy" />
  return (
    <div className="media">
      <img src={imageUrl(ex.id, 0)} alt={`${ex.name} : position de départ`} />
      <img src={imageUrl(ex.id, 1)} alt={`${ex.name} : position d'arrivée`} style={{ opacity: frame }} />
    </div>
  )
}

export function youtubeId(url: string): string | undefined {
  return url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1]
}

export const dateFr = (iso: string, long = false) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', long
    ? { weekday: 'long', day: 'numeric', month: 'long' }
    : { day: 'numeric', month: 'short' })

/** Courbe simple. */
export function Chart({ points, unit }: { points: { date: string; value: number }[]; unit: string }) {
  if (points.length < 2) return <p className="muted">La courbe apparaît après 2 séances.</p>
  const W = 320, H = 130, px = 8, py = 14
  const vals = points.map((p) => p.value)
  const min = Math.min(...vals), max = Math.max(...vals)
  const span = max - min || 1
  const xy = points.map((p, i) => [
    px + (i * (W - 2 * px)) / (points.length - 1),
    H - py - ((p.value - min) * (H - 2 * py)) / span,
  ])
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Évolution de ${fmt(vals[0])} à ${fmt(vals[vals.length - 1])} ${unit}`}>
        <polyline points={xy.map((p) => p.join(',')).join(' ')} />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === xy.length - 1 ? 4 : 2.5} />)}
      </svg>
      <figcaption>
        <span>{dateFr(points[0].date)} · {fmt(vals[0])} {unit}</span>
        <span>{dateFr(points[points.length - 1].date)} · <b>{fmt(vals[vals.length - 1])} {unit}</b></span>
      </figcaption>
    </figure>
  )
}

/** Minuteur de repos. Il utilise l'heure de fin : il reste juste si le téléphone se met en veille. */
export function RestTimer({ until, onChange }: { until: number | null; onChange: (until: number | null) => void }) {
  const [, tick] = useState(0)
  const buzzed = useRef(false)
  useEffect(() => {
    if (!until) return
    buzzed.current = false
    const t = setInterval(() => tick((n) => n + 1), 250)
    return () => clearInterval(t)
  }, [until])
  if (!until) return null
  const left = Math.ceil((until - Date.now()) / 1000)
  if (left <= 0 && !buzzed.current) {
    buzzed.current = true
    try { navigator.vibrate?.([200, 100, 200]) } catch { /* vibration non disponible */ }
  }
  if (left < -20) { queueMicrotask(() => onChange(null)); return null }
  const shown = Math.max(0, left)
  return (
    <div className={`rest ${left <= 0 ? 'done' : ''}`} role="timer">
      <span>{left <= 0 ? 'Repos terminé' : 'Repos'}</span>
      <strong>{Math.floor(shown / 60)}:{String(shown % 60).padStart(2, '0')}</strong>
      <button onClick={() => onChange(Math.max(until, Date.now()) + 30_000)}>+30 s</button>
      <button onClick={() => onChange(null)}>Passer</button>
    </div>
  )
}

export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="row field">
      <span>{label}</span>
      <div className="stepper">
        <button aria-label={`Diminuer : ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output>{value}</output>
        <button aria-label={`Augmenter : ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  )
}

const toNum = (v: string): number | null => {
  const n = parseFloat(v.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : null
}

/** Champ numérique. Il garde le texte saisi (« 42, ») et transmet le nombre. */
export function NumInput({ value, onChange, decimal, ...rest }: {
  value: number | null; onChange: (n: number | null) => void; decimal?: boolean
  placeholder?: string; 'aria-label'?: string
}) {
  const [text, setText] = useState(value == null ? '' : fmt(value))
  const [focused, setFocused] = useState(false)
  const shown = focused ? text : value == null ? '' : fmt(value)
  return (
    <input {...rest} inputMode={decimal ? 'decimal' : 'numeric'} value={shown}
      onFocus={(e) => { setText(value == null ? '' : fmt(value)); setFocused(true); e.target.select() }}
      onBlur={() => setFocused(false)}
      onChange={(e) => { setText(e.target.value); onChange(toNum(e.target.value)) }} />
  )
}
