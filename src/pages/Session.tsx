import { useEffect, useRef, useState } from 'react'
import { CARDIO_MODES, EX } from '../data/exercises'
import { alternatives, HOME_FOCUS, homeFocusOf, toIso, weekPlan, type HomeFocus, type PlannedItem, type PlannedSession } from '../lib/plan'
import {
  deleteLog, fmt, getLog, getOverrides, getSettings, lastPerformance, saveLog, saveSettings, setOverride, setRest, suggestion,
  type Log, type SetEntry,
} from '../lib/store'
import { Chips, dateFr, Media, NumInput, RestBar, Stripes } from '../components'

const emptySets = (n: number): SetEntry[] => Array.from({ length: n }, () => ({ w: null, r: null, done: false }))
const setsOf = (log: Log | undefined, item: PlannedItem) => log?.sets[item.exerciseId] ?? emptySets(item.sets)
const isDone = (log: Log | undefined, item: PlannedItem) => {
  const sets = setsOf(log, item)
  return sets.length > 0 && sets.every((x) => x.done)
}

export default function Session({ week, sessionKey, profileId }: { week: number; sessionKey: string; profileId: string }) {
  const s = getSettings()
  const profile = s.profiles.find((p) => p.id === profileId)!
  const saved = getLog(profileId, week, sessionKey)
  const live = weekPlan(s, week, getOverrides(), profileId).find((p) => p.key === sessionKey)
  // Une séance terminée garde le programme du jour où elle a été faite.
  const plan: PlannedSession | undefined = saved?.finished && saved.plan
    ? { key: sessionKey, kind: saved.kind, title: saved.title, cardio: live?.cardio, ...saved.plan }
    : live

  // À l'ouverture : le premier exercice non terminé de ce profil est déplié.
  const [open, setOpen] = useState<number | null>(() => {
    const i = plan?.items.findIndex((it) => !isDone(saved, it)) ?? -1
    return i >= 0 ? i : null
  })
  const [swap, setSwap] = useState<number | null>(null)
  const openRef = useRef<HTMLLIElement>(null)
  const firstRender = useRef(true)
  useEffect(() => {
    // Le défilement amène l'exercice déplié en haut de l'écran. À l'ouverture, seulement s'il n'est pas le premier.
    const first = firstRender.current
    firstRender.current = false
    if (open === null || (first && open === 0)) return
    openRef.current?.scrollIntoView({ block: 'start', behavior: first ? 'auto' : 'smooth' })
  }, [open])

  if (!plan) {
    return (
      <div className="panel">
        <h2>{profile.name} n'a pas cette séance</h2>
        <p className="muted">Cette séance appartient à l'autre profil. Changez de profil en haut de l'écran, ou revenez à la semaine.</p>
        <a className="btn ghost" href={`#/w/${week}`}>Voir la semaine de {profile.name}</a>
      </div>
    )
  }

  const log: Log = saved ?? {
    profileId, week, sessionKey, kind: plan.kind, title: plan.title, date: toIso(new Date()), finished: false, sets: {},
    ...(plan.cardio ? { cardio: { modeId: plan.cardio.modeId, minutes: null, km: null, effort: null } } : {}),
  }
  const update = (patch: Partial<Log>) => saveLog({ ...log, ...patch })
  const doneCount = plan.items.filter((it) => isDone(log, it)).length
  const snapshot = { focus: plan.focus, items: plan.items, stretches: plan.stretches }

  const afterSet = (index: number, next: Log, rest: number) => {
    setRest(profileId, Date.now() + rest * 1000)
    // Exercice terminé : l'exercice suivant non terminé se déplie.
    if (isDone(next, plan.items[index])) {
      const later = plan.items.findIndex((it, i) => i > index && !isDone(next, it))
      const any = plan.items.findIndex((it) => !isDone(next, it))
      setOpen(later >= 0 ? later : any >= 0 ? any : null)
    }
  }

  return (
    <>
      <header className="session-head">
        <h1>{plan.title}</h1>
        <p className="muted">{plan.focus}</p>
        {plan.items.length > 0 && <Stripes total={plan.items.length} done={doneCount} label={`${doneCount} exercices terminés sur ${plan.items.length}`} />}
        <label className="date">
          <span>Séance du</span>
          <input type="date" value={log.date} onChange={(e) => e.target.value && update({ date: e.target.value })} />
        </label>
      </header>

      {plan.kind === 'home' && !log.finished && (
        <section className="panel">
          <h2>Thème de la séance maison</h2>
          <Chips label="Thème de la séance maison" options={HOME_FOCUS} value={homeFocusOf(profile)}
            onChange={(homeFocus: HomeFocus[]) => saveSettings({ ...s, profiles: s.profiles.map((p) => (p.id === profileId ? { ...p, homeFocus } : p)) })} />
          <p className="muted">Choisissez 1 ou plusieurs thèmes. Faites les exercices en circuit : 1 série de chaque, puis recommencez.</p>
        </section>
      )}

      {plan.cardio && <CardioBlock plan={plan} log={log} update={update} />}

      <ul className="list">
        {plan.items.map((item, i) => (
          <ExerciseCard key={`${item.slot}:${item.exerciseId}`} item={item} log={log} isOpen={open === i}
            innerRef={open === i ? openRef : undefined}
            onToggle={() => setOpen(open === i ? null : i)}
            onWrite={(sets, validated) => {
              const next = { ...log, sets: { ...log.sets, [item.exerciseId]: sets } }
              saveLog(next)
              if (validated) afterSet(i, next, item.rest)
            }}
            onSwap={() => setSwap(i)} />
        ))}
      </ul>

      <section className="panel">
        <h2>Étirements</h2>
        <p className="muted">Tenez chaque position 30 secondes.</p>
        <ul className="stretches">
          {plan.stretches.map((id) => (
            <li key={id}><a href={`#/exo/${id}`}><Media ex={EX[id]} small /><span>{EX[id].name}</span></a></li>
          ))}
        </ul>
        <label className="check">
          <input type="checkbox" checked={!!log.stretched} onChange={(e) => update({ stretched: e.target.checked })} />
          Étirements faits
        </label>
      </section>

      <textarea placeholder="Note sur la séance (optionnel)" aria-label="Note sur la séance" value={log.note ?? ''} rows={2}
        onChange={(e) => update({ note: e.target.value })} />

      {log.finished ? (
        <button className="btn ghost" onClick={() => update({ finished: false })}>Rouvrir la séance</button>
      ) : (
        <button className="btn" onClick={() => { update({ finished: true, plan: snapshot }); window.location.hash = `#/w/${week}` }}>
          Terminer la séance
        </button>
      )}
      {saved && (
        <button className="btn link danger" onClick={() => {
          if (confirm(`Effacer toutes les données de cette séance pour ${profile.name} ?`)) { deleteLog(log); window.location.hash = `#/w/${week}` }
        }}>Effacer cette séance</button>
      )}

      {swap !== null && (
        <SwapSheet item={plan.items[swap]} onClose={() => setSwap(null)}
          onPick={(id) => { setOverride(plan.items[swap].overrideKey, id); setSwap(null) }} />
      )}
      <RestBar profileId={profileId} />
    </>
  )
}

function ExerciseCard({ item, log, isOpen, innerRef, onToggle, onWrite, onSwap }: {
  item: PlannedItem; log: Log; isOpen: boolean; innerRef?: React.Ref<HTMLLIElement>
  onToggle: () => void; onWrite: (sets: SetEntry[], validated: boolean) => void; onSwap: () => void
}) {
  const ex = EX[item.exerciseId]
  const timed = ex.unit === 's'
  const last = lastPerformance(log.profileId, ex.id, log)
  const tip = suggestion(last, item.repMax, item.sets, timed)
  const sets = setsOf(log, item)
  const done = sets.filter((x) => x.done).length
  const complete = isDone(log, item)
  const ghost = (i: number) => last?.sets[Math.min(i, last.sets.length - 1)]
  const edit = (i: number, patch: Partial<SetEntry>) => onWrite(sets.map((x, j) => (j === i ? { ...x, ...patch } : x)), false)

  const toggle = (i: number) => {
    const cur = sets[i]
    if (cur.done) return edit(i, { done: false })
    // Champs vides : l'application reprend la série précédente, puis la dernière séance.
    const prev = i > 0 ? sets[i - 1] : undefined
    const w = cur.w ?? prev?.w ?? ghost(i)?.w ?? null
    const r = cur.r ?? prev?.r ?? ghost(i)?.r ?? item.repMin
    onWrite(sets.map((x, j) => (j === i ? { w, r, done: true } : x)), true)
  }

  return (
    <li ref={innerRef} className={`exo ${isOpen ? 'open' : ''} ${complete ? 'complete' : ''}`}>
      <button className="exo-head" onClick={onToggle} aria-expanded={isOpen}>
        <Media ex={ex} small />
        <span className="grow">
          <strong>{ex.name}</strong>
          <span className="sub">{item.sets} séries de {item.repMin} à {item.repMax} {timed ? 's' : 'rép.'}</span>
        </span>
        <span className="count" aria-label={`${done} séries faites sur ${sets.length}`}>{complete ? '✓' : `${done}/${sets.length}`}</span>
      </button>

      {isOpen && (
        <div className="exo-body">
          <p className="last">
            {last ? <>Dernière fois : <b>{describe(last.sets, timed)}</b></> : 'Premier essai : choisissez une charge facile.'}
            {tip && <span>{tip}</span>}
          </p>
          <div className={`sets ${timed ? 'timed' : ''}`}>
            {sets.map((st, i) => (
              <div key={i} className={`set ${st.done ? 'done' : ''}`}>
                <span className="n">{i + 1}</span>
                {!timed && (
                  <label><NumInput decimal aria-label={`Série ${i + 1} : charge en kg`}
                    placeholder={ghost(i)?.w != null ? fmt(ghost(i)!.w!) : ex.equip === 'poids du corps' ? '+0' : '0'}
                    value={st.w} onChange={(w) => edit(i, { w })} /><span>kg</span></label>
                )}
                <label><NumInput aria-label={`Série ${i + 1} : ${timed ? 'secondes' : 'répétitions'}`}
                  placeholder={ghost(i)?.r != null ? String(ghost(i)!.r) : String(item.repMin)}
                  value={st.r} onChange={(r) => edit(i, { r })} /><span>{timed ? 's' : 'rép.'}</span></label>
                <button className="tick" aria-pressed={st.done} aria-label={`Valider la série ${i + 1}`} onClick={() => toggle(i)}>✓</button>
              </div>
            ))}
          </div>
          <div className="chips">
            <button className="chip" onClick={() => onWrite([...sets, { w: null, r: null, done: false }], false)}>+ Série</button>
            {sets.length > 1 && <button className="chip" onClick={() => onWrite(sets.slice(0, -1), false)}>− Série</button>}
            <button className="chip" onClick={onSwap}>Remplacer</button>
            <a className="chip" href={`#/exo/${ex.id}`}>Voir l'exercice</a>
          </div>
          <p className="muted small">Repos conseillé : {item.rest} s. Le minuteur démarre quand vous validez une série.</p>
        </div>
      )}
    </li>
  )
}

function describe(sets: SetEntry[], timed: boolean): string {
  const same = sets.every((x) => x.w === sets[0].w && x.r === sets[0].r)
  const one = (x: SetEntry) => (timed ? `${x.r} s` : x.w ? `${x.r} × ${fmt(x.w)} kg` : `${x.r} rép.`)
  return same ? `${sets.length} × ${one(sets[0])}` : sets.map(one).join(', ')
}

function SwapSheet({ item, onPick, onClose }: { item: PlannedItem; onPick: (id: string) => void; onClose: () => void }) {
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Remplacer l'exercice" onClick={(e) => e.stopPropagation()}>
        <h2>Remplacer {EX[item.exerciseId].name}</h2>
        <p className="muted">Le remplacement reste actif jusqu'à la fin du bloc.</p>
        <ul className="list">
          {alternatives(item).map((e) => (
            <li key={e.id}>
              <button className="row-link" onClick={() => onPick(e.id)}>
                <Media ex={e} small />
                <span className="grow"><strong>{e.name}</strong><span className="sub">{e.equip}</span></span>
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
  const target = plan.cardio
  const c = log.cardio ?? { modeId: target?.modeId ?? 'autre', minutes: null, km: null, effort: null }
  const set = (patch: Partial<typeof c>) => update({ cardio: { ...c, ...patch } })
  return (
    <section className="panel">
      {target && (
        <>
          <h2>{target.title}, environ {target.minutes} min</h2>
          <ol className="steps">{target.steps.map((st) => <li key={st}>{st}</li>)}</ol>
        </>
      )}
      <label className="field"><span>Appareil</span>
        <select value={c.modeId} onChange={(e) => set({ modeId: e.target.value })}>
          {CARDIO_MODES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          <option value="autre">Autre (extérieur, cours…)</option>
        </select>
      </label>
      <div className="grid3">
        <label className="stack"><span>Durée (min)</span>
          <NumInput value={c.minutes} placeholder={String(target?.minutes ?? 30)} onChange={(minutes) => set({ minutes })} /></label>
        <label className="stack"><span>Distance (km)</span>
          <NumInput decimal value={c.km} placeholder="0" onChange={(km) => set({ km })} /></label>
        <label className="stack"><span>Effort sur 10</span>
          <NumInput value={c.effort} placeholder="5" onChange={(effort) => set({ effort })} /></label>
      </div>
      {log.finished && <p className="muted">Séance du {dateFr(log.date, true)}.</p>}
    </section>
  )
}
