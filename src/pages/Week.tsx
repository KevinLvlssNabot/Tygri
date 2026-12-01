import { blockOf, toIso, weekIndexOf, weekPlan, weekStart } from '../lib/plan'
import { getLog, getOverrides, getSettings } from '../lib/store'
import { dateFr, Stripes } from '../components'

const KIND = { strength: 'Muscu', cardio: 'Cardio', home: 'Maison' }

export default function Week({ profileId, week }: { profileId: string; week?: number }) {
  const s = getSettings()
  const current = weekIndexOf(s, toIso(new Date()))
  const w = week ?? current
  const plan = weekPlan(s, w, getOverrides(), profileId)
  const logs = plan.map((p) => getLog(profileId, w, p.key))
  const done = logs.filter((l) => l?.finished).length
  const inBlock = (w % s.blockWeeks) + 1
  const started = plan.findIndex((_, i) => logs[i] && !logs[i]!.finished)
  const next = w !== current ? -1 : started >= 0 ? started : plan.findIndex((_, i) => !logs[i]?.finished)

  return (
    <>
      <div className="weeknav">
        <div>
          <h1>{w === current ? 'Cette semaine' : `Semaine du ${dateFr(weekStart(s, w))}`}</h1>
          <p className="muted">Bloc {blockOf(s, w) + 1}, semaine {inBlock} sur {s.blockWeeks}</p>
        </div>
        <a className="round" href={`#/w/${Math.max(0, w - 1)}`} aria-label="Semaine précédente" aria-disabled={w === 0}>‹</a>
        <a className="round" href={`#/w/${w + 1}`} aria-label="Semaine suivante">›</a>
      </div>

      {plan.length > 0 && <Stripes total={plan.length} done={done} label={`${done} séances faites sur ${plan.length}`} />}
      {plan.length === 0 && <p className="panel muted">Aucune séance cette semaine. Ajoutez des séances dans les réglages.</p>}

      <ul className="list">
        {plan.map((p, i) => {
          const log = logs[i]
          const state = log?.finished ? 'finished' : i === next ? 'next' : ''
          return (
            <li key={p.key}>
              <a className={`session ${state}`} href={`#/s/${w}/${p.key}`}>
                <span className={`kind ${p.kind}`}>{KIND[p.kind]}</span>
                <strong>{p.title}</strong>
                <span className="sub">{log?.finished && log.plan ? log.plan.focus : p.focus}</span>
                <span className="foot">
                  <span>{p.kind === 'cardio' ? `${p.cardio!.minutes} min` : `${p.items.length} exercices`}</span>
                  {log?.finished ? <b className="state ok">Fait le {dateFr(log.date)}</b>
                    : i === next ? <b className="state cta">{log ? 'Reprendre' : 'Commencer'}</b>
                    : log ? <b className="state">En cours</b> : null}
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
