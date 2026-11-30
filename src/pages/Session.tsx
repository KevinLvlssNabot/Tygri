import { useState } from 'react'
import { CARDIO_MODES, EX } from '../data/exercises'
import { alternatives, blockOf, overrideKey, toIso, weekPlan, type PlannedItem, type PlannedSession } from '../lib/plan'
import {
  deleteLog, fmt, getLog, getOverrides, getSettings, lastPerformance, saveLog, setOverride, suggestion,
  type Log, type SetEntry,
} from '../lib/store'
import { dateFr, Media, NumInput, RestTimer } from '../components'

export default function Session({ week, sessionKey, profileId }: { week: number; sessionKey: string; profileId: string }) {
  const s = getSettings()
  const plan = weekPlan(s, week, getOverrides(), profileId).find((p) => p.key === sessionKey)
  const [open, setOpen] = useState<number | null>(0)
  const [swap, setSwap] = useState<number | null>(null)
  const [rest, setRest] = useState<number | null>(null)

  if (!plan) return <><a className="back" href="#/">‹ Semaine</a><p className="card">Cette séance n'existe pas pour ce profil.</p></>

  const profile = s.profiles.find((p) => p.id === profileId)!
  const saved = getLog(profileId, week, sessionKey)
  const log: Log = saved ?? {
    profileId, week, sessionKey, kind: plan.kind, title: plan.title, date: toIso(new Date()), finished: false, sets: {},
    ...(plan.cardio ? { cardio: { modeId: plan.cardio.modeId, minutes: null, km: null, effort: null } } : {}),
  }
  const update = (patch: Partial<Log>) => saveLog({ ...log, ...patch })
  const block = blockOf(s, week)

  const doneCount = plan.items.filter((it) => (log.sets[it.exerciseId] ?? []).some((x) => x.done)).length

  return (
    <div className="session-page">
      <a className="back" href={`#/w/${week}`}>‹ Semaine</a>
      <header className="session-head">
        <h1>{plan.title}</h1>
        <p className="muted">{plan.focus} · {profile.name}</p>
        <label className="date">
          <span className="muted">Date</span>
          <input type="date" value={log.date} onChange={(e) => e.target.value && update({ date: e.target.value })} />
        </label>
      </header>

      {plan.cardio && <CardioBlock plan={plan} log={log} update={update} />}

      {plan.kind === 'home' && (
        <p className="note">Circuit : faites 1 série de chaque exercice, puis recommencez. Faites 3 tours.</p>
      )}

      <ul className="list">
        {plan.items.map((item, i) => (
          <ExerciseCard key={item.slot} item={item} log={log} update={update} isOpen={open === i}
            onToggle={() => setOpen(open === i ? null : i)}
            onRest={() => setRest(Date.now() + item.rest * 1000)}
            onSwap={() => setSwap(item.slot)} />
        ))}
      </ul>

      <section className="card">
        <h2>Étirements <small className="muted">· 30 s par position</small></h2>
        <ul className="stretches">
          {plan.stretches.map((id) => (
            <li key={id}>
              <a href={`#/exo/${id}`}><Media ex={EX[id]} small /><span>{EX[id].name}</span></a>
            </li>
          ))}
        </ul>
        <label className="check">
          <input type="checkbox" checked={!!log.stretched} onChange={(e) => update({ stretched: e.target.checked })} />
          Étirements faits
        </label>
      </section>

      <textarea placeholder="Note sur la séance (optionnel)" value={log.note ?? ''} rows={2}
        onChange={(e) => update({ note: e.target.value })} />

      {log.finished ? (
        <button className="btn ghost" onClick={() => update({ finished: false })}>Rouvrir la séance</button>
      ) : (
        <button className="btn" onClick={() => { update({ finished: true }); window.location.hash = `#/w/${week}` }}>
          Terminer la séance{plan.items.length ? ` (${doneCount}/${plan.items.length})` : ''}
        </button>
      )}
      {saved && (
        <button className="btn link danger" onClick={() => {
          if (confirm('Effacer toutes les données de cette séance ?')) { deleteLog(log); window.location.hash = `#/w/${week}` }
        }}>Effacer cette séance</button>
      )}

      {swap !== null && (
        <SwapSheet item={plan.items.find((it) => it.slot === swap)!} onClose={() => setSwap(null)}
          onPick={(id) => {
            setOverride(overrideKey(block, plan.key, swap, plan.kind === 'home' ? profileId : undefined), id)
            setSwap(null)
          }} />
      )}
      <RestTimer until={rest} onChange={setRest} />
    </div>
  )
}

function ExerciseCard({ item, log, update, isOpen, onToggle, onRest, onSwap }: {
  item: PlannedItem; log: Log; update: (p: Partial<Log>) => void
  isOpen: boolean; onToggle: () => void; onRest: () => void; onSwap: () => void
}) {
  const ex = EX[item.exerciseId]
  const timed = ex.unit === 's'
  const last = lastPerformance(log.profileId, ex.id, log)
  const tip = suggestion(last, item.repMax, item.sets, timed)
  const sets: SetEntry[] = log.sets[ex.id] ?? Array.from({ length: item.sets }, () => ({ w: null, r: null, done: false }))
  const done = sets.filter((x) => x.done).length
  const write = (next: SetEntry[]) => update({ sets: { ...log.sets, [ex.id]: next } })
  const ghost = (i: number) => last?.sets[Math.min(i, last.sets.length - 1)]

  const toggle = (i: number) => {
    const cur = sets[i]
    if (cur.done) return write(sets.map((x, j) => (j === i ? { ...x, done: false } : x)))
    // Champs vides : l'application reprend la série précédente, puis la dernière séance.
    const prev = i > 0 ? sets[i - 1] : undefined
    const w = cur.w ?? prev?.w ?? ghost(i)?.w ?? null
    const r = cur.r ?? prev?.r ?? ghost(i)?.r ?? item.repMin
    write(sets.map((x, j) => (j === i ? { w, r, done: true } : x)))
    onRest()
  }

  return (
    <li className={`card exo ${done >= item.sets ? 'finished' : ''}`}>
      <button className="exo-head" onClick={onToggle} aria-expanded={isOpen}>
        <Media ex={ex} small />
        <span className="grow">
          <strong>{ex.name}</strong>
          <small>{item.sets} × {item.repMin}–{item.repMax} {timed ? 's' : 'rép.'} · repos {item.rest} s</small>
          <small className="muted">
            {last ? `Dernière fois : ${describe(last.sets, timed)}` : 'Premier essai : choisissez une charge facile.'}
          </small>
        </span>
        <span className={`badge ${done >= item.sets ? 'ok' : done ? 'run' : ''}`}>{done}/{sets.length}</span>
      </button>

      {isOpen && (
        <div className="exo-body">
          {tip && <p className="note">{tip}</p>}
          <div className="sets">
            <div className="set head"><span>Série</span>{!timed && <span>kg</span>}<span>{timed ? 'secondes' : 'rép.'}</span><span /></div>
            {sets.map((st, i) => (
              <div key={i} className={`set ${st.done ? 'done' : ''}`}>
                <span>{i + 1}</span>
                {!timed && (
                  <NumInput decimal aria-label={`Série ${i + 1} : charge en kg`}
                    placeholder={ghost(i)?.w != null ? fmt(ghost(i)!.w!) : ex.equip === 'poids du corps' ? '+ kg' : 'kg'}
                    value={st.w} onChange={(w) => write(sets.map((x, j) => (j === i ? { ...x, w } : x)))} />
                )}
                <NumInput aria-label={`Série ${i + 1} : ${timed ? 'secondes' : 'répétitions'}`}
                  placeholder={ghost(i)?.r != null ? String(ghost(i)!.r) : `${item.repMin}–${item.repMax}`}
                  value={st.r} onChange={(r) => write(sets.map((x, j) => (j === i ? { ...x, r } : x)))} />
                <button className="tick" aria-pressed={st.done} aria-label={`Valider la série ${i + 1}`} onClick={() => toggle(i)}>✓</button>
              </div>
            ))}
          </div>
          <div className="row actions">
            <button className="chip" onClick={() => write([...sets, { w: null, r: null, done: false }])}>+ Série</button>
            {sets.length > 1 && <button className="chip" onClick={() => write(sets.slice(0, -1))}>− Série</button>}
            <button className="chip" onClick={onSwap}>Remplacer</button>
            <a className="chip" href={`#/exo/${ex.id}`}>Voir l'exercice</a>
          </div>
        </div>
      )}
    </li>
  )
}

function describe(sets: SetEntry[], timed: boolean): string {
  const same = sets.every((x) => x.w === sets[0].w && x.r === sets[0].r)
  const one = (x: SetEntry) => (timed ? `${x.r} s` : x.w ? `${x.r} × ${fmt(x.w)} kg` : `${x.r} rép.`)
  return same ? `${sets.length} × ${one(sets[0])}` : sets.map(one).join(' · ')
}

function SwapSheet({ item, onPick, onClose }: { item: PlannedItem; onPick: (id: string) => void; onClose: () => void }) {
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Remplacer l'exercice" onClick={(e) => e.stopPropagation()}>
        <h2>Remplacer : {EX[item.exerciseId].name}</h2>
        <p className="muted">Le remplacement s'applique jusqu'à la fin du bloc.</p>
        <ul className="list">
          {alternatives(item).map((e) => (
            <li key={e.id}>
              <button className="card session" onClick={() => onPick(e.id)}>
                <Media ex={e} small />
                <span className="grow"><strong>{e.name}</strong><small className="muted">{e.equip}</small></span>
              </button>
            </li>
          ))}
        </ul>
        <button className="btn ghost" onClick={onClose}>Annuler</button>
      </div>
    </div>
  )
}

function CardioBlock({ plan, log, update }: { plan: PlannedSession; log: Log; update: (p: Partial<Log>) => void }) {
  const c = log.cardio ?? { modeId: plan.cardio!.modeId, minutes: null, km: null, effort: null }
  const set = (patch: Partial<typeof c>) => update({ cardio: { ...c, ...patch } })
  return (
    <section className="card">
      <h2>{plan.cardio!.title} <small className="muted">· environ {plan.cardio!.minutes} min</small></h2>
      <ol className="steps">{plan.cardio!.steps.map((st) => <li key={st}>{st}</li>)}</ol>
      <label className="field"><span>Appareil</span>
        <select value={c.modeId} onChange={(e) => set({ modeId: e.target.value })}>
          {CARDIO_MODES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          <option value="autre">Autre (extérieur, cours…)</option>
        </select>
      </label>
      <div className="grid3">
        <label className="field col"><span>Durée (min)</span>
          <NumInput value={c.minutes} placeholder={String(plan.cardio!.minutes)} onChange={(minutes) => set({ minutes })} /></label>
        <label className="field col"><span>Distance (km)</span>
          <NumInput decimal value={c.km} placeholder="—" onChange={(km) => set({ km })} /></label>
        <label className="field col"><span>Effort (1–10)</span>
          <NumInput value={c.effort} placeholder="—" onChange={(effort) => set({ effort })} /></label>
      </div>
      {log.finished && <p className="muted">Séance du {dateFr(log.date, true)}.</p>}
    </section>
  )
}
