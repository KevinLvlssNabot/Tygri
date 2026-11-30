import { CARDIO_MODES, EX } from '../data/exercises'
import { toIso, weekIndexOf } from '../lib/plan'
import { fmt, getSettings, historyOf, logsOf } from '../lib/store'
import { Chart, dateFr, Media } from '../components'

export default function Progress({ profileId }: { profileId: string }) {
  const s = getSettings()
  const logs = logsOf(profileId).filter((l) => l.finished)
  const now = weekIndexOf(s, toIso(new Date()))
  const weeks = new Set(logs.map((l) => l.week))
  let streak = 0
  for (let w = weeks.has(now) ? now : now - 1; w >= 0 && weeks.has(w); w--) streak++

  const ids = [...new Set(logsOf(profileId).flatMap((l) => Object.keys(l.sets)))].filter((id) => EX[id])
  const rows = ids
    .map((id) => ({ ex: EX[id], h: historyOf(profileId, id) }))
    .filter((r) => r.h.length)
    .sort((a, b) => b.h[b.h.length - 1].date.localeCompare(a.h[a.h.length - 1].date))

  const cardio = logs.filter((l) => l.kind === 'cardio' && l.cardio?.minutes)
  const name = s.profiles.find((p) => p.id === profileId)?.name

  return (
    <>
      <h1>Progrès de {name}</h1>
      <div className="stats">
        <div><strong>{logs.filter((l) => l.week === now).length}</strong><span>séances cette semaine</span></div>
        <div><strong>{logs.length}</strong><span>séances au total</span></div>
        <div><strong>{streak}</strong><span>semaines de suite</span></div>
      </div>

      <h2>Charges</h2>
      {rows.length === 0 && <p className="card muted">Aucune donnée. Validez des séries pendant une séance.</p>}
      <ul className="list">
        {rows.map(({ ex, h }) => {
          const first = h[0], last = h[h.length - 1]
          const weighted = last.top > 0
          const delta = weighted ? last.top - first.top : last.best - first.best
          return (
            <li key={ex.id}>
              <a className="card session" href={`#/exo/${ex.id}`}>
                <Media ex={ex} small />
                <span className="grow">
                  <strong>{ex.name}</strong>
                  <small className="muted">{h.length} séance{h.length > 1 ? 's' : ''} · {dateFr(last.date)}</small>
                </span>
                <span className="right">
                  <strong>{weighted ? `${fmt(last.top)} kg` : `${fmt(last.best)} ${ex.unit === 's' ? 's' : 'rép.'}`}</strong>
                  {h.length > 1 && <small className={delta > 0 ? 'up' : 'muted'}>{delta > 0 ? '+' : ''}{fmt(delta)}</small>}
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      <h2>Cardio</h2>
      {cardio.length === 0 && <p className="card muted">Aucune séance de cardio terminée.</p>}
      {cardio.length > 0 && (
        <section className="card">
          <Chart unit="min" points={cardio.map((l) => ({ date: l.date, value: l.cardio!.minutes! }))} />
          <ul className="plain">
            {cardio.slice(-8).reverse().map((l) => (
              <li key={l.week + l.sessionKey}>
                <span>{dateFr(l.date)} · {CARDIO_MODES.find((m) => m.id === l.cardio!.modeId)?.name ?? 'Autre'}</span>
                <span>{l.cardio!.minutes} min{l.cardio!.km ? ` · ${fmt(l.cardio!.km)} km` : ''}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
