import { blockOf, toIso, weekIndexOf, weekPlan, weekStart } from '../lib/plan'
import { getLog, getOverrides, getSettings } from '../lib/store'
import { dateFr } from '../components'

const ICON = { strength: '🏋️', cardio: '🏃', home: '🏠' }

export default function Week({ profileId, week }: { profileId: string; week?: number }) {
  const s = getSettings()
  const current = weekIndexOf(s, toIso(new Date()))
  const w = week ?? current
  const plan = weekPlan(s, w, getOverrides(), profileId)
  const logs = plan.map((p) => getLog(profileId, w, p.key))
  const done = logs.filter((l) => l?.finished).length
  const inBlock = (w % s.blockWeeks) + 1
  const next = plan.findIndex((_, i) => !logs[i]?.finished)

  return (
    <>
      <div className="weeknav">
        <a className="icon-btn" href={`#/w/${Math.max(0, w - 1)}`} aria-label="Semaine précédente" aria-disabled={w === 0}>‹</a>
        <div>
          <h1>{w === current ? 'Cette semaine' : `Semaine du ${dateFr(weekStart(s, w))}`}</h1>
          <p className="muted">Bloc {blockOf(s, w) + 1} · semaine {inBlock} sur {s.blockWeeks}</p>
        </div>
        <a className="icon-btn" href={`#/w/${w + 1}`} aria-label="Semaine suivante">›</a>
      </div>

      <div className="meter" aria-label={`${done} séances faites sur ${plan.length}`}>
        {plan.map((p, i) => <i key={p.key} className={logs[i]?.finished ? 'on' : ''} />)}
        <span>{done} / {plan.length} séances</span>
      </div>

      {plan.length === 0 && <p className="card muted">Aucune séance. Ajoutez des séances dans les réglages.</p>}

      <ul className="list">
        {plan.map((p, i) => {
          const log = logs[i]
          return (
            <li key={p.key}>
              <a className={`card session ${log?.finished ? 'finished' : ''} ${i === next && w === current ? 'next' : ''}`} href={`#/s/${w}/${p.key}`}>
                <span className="emoji" aria-hidden="true">{ICON[p.kind]}</span>
                <span className="grow">
                  <strong>{p.title}</strong>
                  <small>{p.focus}</small>
                  <small className="muted">
                    {p.kind === 'cardio' ? `${p.cardio!.minutes} min` : `${p.items.length} exercices`} + étirements
                  </small>
                </span>
                <span className={`badge ${log?.finished ? 'ok' : log ? 'run' : ''}`}>
                  {log?.finished ? `Fait · ${dateFr(log.date)}` : log ? 'En cours' : i === next && w === current ? 'À faire' : ''}
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      {inBlock === s.blockWeeks && (
        <p className="note">Dernière semaine du bloc. Les exercices changent la semaine prochaine.</p>
      )}
      {w !== current && <a className="btn ghost" href="#/">Revenir à cette semaine</a>}
    </>
  )
}
