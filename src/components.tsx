import { useEffect, useRef, useState } from 'react'
import { imageUrl, type Exercise } from './data/exercises'
import { fmt, getProfileId, getRest, getSettings, setProfileId, setRest } from './lib/store'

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

/** Barre de progression en rayures : 1 rayure par étape. */
export function Stripes({ total, done, label }: { total: number; done: number; label: string }) {
  return (
    <div className="stripes" role="img" aria-label={label}>
      <div className="stripes-bars">
        {Array.from({ length: total }, (_, i) => <i key={i} className={i < done ? 'on' : ''} />)}
      </div>
      <span><b>{done}</b> sur {total}</span>
    </div>
  )
}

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
  const line = xy.map((p) => p.join(',')).join(' ')
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Évolution de ${fmt(vals[0])} à ${fmt(vals[vals.length - 1])} ${unit}`}>
        <polygon className="area" points={`${px},${H} ${line} ${W - px},${H}`} />
        <polyline points={line} />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === xy.length - 1 ? 5 : 2.5} />)}
      </svg>
      <figcaption>
        <span>{dateFr(points[0].date)} : {fmt(vals[0])} {unit}</span>
        <span>{dateFr(points[points.length - 1].date)} : <b>{fmt(vals[vals.length - 1])} {unit}</b></span>
      </figcaption>
    </figure>
  )
}

// ---- Repos ----

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Secondes restantes d'un minuteur. La valeur se met à jour 4 fois par seconde. */
function useLeft(until: number | null): number | null {
  const [, tick] = useState(0)
  useEffect(() => {
    if (!until) return
    const t = setInterval(() => tick((n) => n + 1), 250)
    return () => clearInterval(t)
  }, [until])
  return until ? Math.ceil((until - Date.now()) / 1000) : null
}

/** Surveille les minuteurs de tous les profils : vibration à la fin, puis effacement après 20 s. */
export function RestKeeper() {
  const buzzed = useRef<Record<string, number>>({})
  useEffect(() => {
    const t = setInterval(() => {
      for (const p of getSettings().profiles) {
        const until = getRest(p.id)
        if (!until) continue
        const left = until - Date.now()
        if (left <= 0 && buzzed.current[p.id] !== until) {
          buzzed.current[p.id] = until
          try { navigator.vibrate?.([200, 100, 200]) } catch { /* vibration non disponible */ }
        }
        if (left < -20_000) setRest(p.id, null)
      }
    }, 500)
    return () => clearInterval(t)
  }, [])
  return null
}

/** Barre de repos du profil affiché. */
export function RestBar({ profileId }: { profileId: string }) {
  const until = getRest(profileId)
  const left = useLeft(until)
  if (!until || left === null) return null
  return (
    <div className={`rest ${left <= 0 ? 'done' : ''}`} role="timer">
      <span>{left <= 0 ? 'Repos terminé' : 'Repos'}</span>
      <strong>{clock(Math.max(0, left))}</strong>
      <button onClick={() => setRest(profileId, Math.max(until, Date.now()) + 30_000)}>+30 s</button>
      <button onClick={() => setRest(profileId, null)}>Passer</button>
    </div>
  )
}

function BubbleTimer({ profileId }: { profileId: string }) {
  const left = useLeft(getRest(profileId))
  if (left === null) return <small aria-hidden="true">&nbsp;</small>
  return <small className={left <= 0 ? 'go' : ''} role="timer">{left <= 0 ? 'Prêt' : clock(left)}</small>
}

/** Bulles de profil : 1 touche pour changer de personne. Le repos de l'autre profil reste visible. */
export function ProfileBubbles() {
  const active = getProfileId()
  return (
    <div className="bubbles" role="tablist" aria-label="Profil">
      {getSettings().profiles.map((p, i) => (
        <button key={p.id} role="tab" aria-selected={p.id === active} aria-label={`Profil ${p.name}`}
          className={`bubble p${i} ${p.id === active ? 'on' : ''}`} onClick={() => setProfileId(p.id)}>
          <span>{p.name.trim().slice(0, 1).toUpperCase() || '?'}</span>
          {p.id === active ? <small>{p.name}</small> : <BubbleTimer profileId={p.id} />}
        </button>
      ))}
    </div>
  )
}

export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="field">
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

/** Choix multiple en pastilles. Au moins 1 valeur reste choisie. */
export function Chips<T extends string>({ options, value, onChange, label }: {
  options: { id: T; label: string }[]; value: T[]; onChange: (v: T[]) => void; label: string
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o.id)
        return (
          <button key={o.id} className={`chip ${on ? 'on' : ''}`} aria-pressed={on}
            onClick={() => {
              const next = on ? value.filter((v) => v !== o.id) : [...value, o.id]
              if (next.length) onChange(next)
            }}>{o.label}</button>
        )
      })}
    </div>
  )
}
