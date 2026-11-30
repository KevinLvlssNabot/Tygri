import { useState } from 'react'
import { EX, EXERCISES, PATTERN_LABEL, youtubeSearchUrl, type Pattern } from '../data/exercises'
import { fmt, getVideo, historyOf, setVideo } from '../lib/store'
import { Chart, dateFr, Media, youtubeId } from '../components'

export function Library() {
  const [q, setQ] = useState('')
  const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const found = EXERCISES.filter((e) => norm(`${e.name} ${e.muscles} ${e.equip}`).includes(norm(q)))
  const groups = [...new Set(found.map((e) => e.pattern))]
  return (
    <>
      <h1>Exercices</h1>
      <input type="search" placeholder="Chercher un exercice, un muscle, un appareil" value={q} onChange={(e) => setQ(e.target.value)} />
      {found.length === 0 && <p className="card muted">Aucun exercice trouvé.</p>}
      {groups.map((g: Pattern) => (
        <section key={g}>
          <h2>{PATTERN_LABEL[g]}</h2>
          <ul className="list">
            {found.filter((e) => e.pattern === g).map((e) => (
              <li key={e.id}>
                <a className="card session" href={`#/exo/${e.id}`}>
                  <Media ex={e} small />
                  <span className="grow"><strong>{e.name}</strong><small className="muted">{e.muscles} · {e.equip}</small></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

export function ExercisePage({ id, profileId }: { id: string; profileId: string }) {
  const ex = EX[id]
  const [editing, setEditing] = useState(false)
  const [url, setUrl] = useState('')
  if (!ex) return <p className="card">Exercice inconnu.</p>
  const video = getVideo(id)
  const vid = video ? youtubeId(video) : undefined
  const h = historyOf(profileId, id)
  const weighted = h.some((p) => p.top > 0)

  return (
    <>
      <button className="back" onClick={() => history.back()}>‹ Retour</button>
      <h1>{ex.name}</h1>
      <p className="muted">{ex.muscles} · {ex.equip}</p>
      <Media ex={ex} />
      <section className="card">
        <h2>Exécution</h2>
        <ol className="steps">{ex.tips.split(/(?<=\.)\s+/).map((t) => <li key={t}>{t}</li>)}</ol>
      </section>

      <section className="card">
        <h2>Vidéo</h2>
        {vid ? (
          <div className="video"><iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title={`Vidéo : ${ex.name}`} allowFullScreen loading="lazy" /></div>
        ) : video ? <a className="btn ghost" href={video} target="_blank" rel="noreferrer">Ouvrir la vidéo enregistrée</a> : null}
        <a className="btn ghost" href={youtubeSearchUrl(ex)} target="_blank" rel="noreferrer">Chercher sur YouTube</a>
        {editing ? (
          <div className="row">
            <input type="url" placeholder="Collez un lien YouTube" value={url} onChange={(e) => setUrl(e.target.value)} />
            <button className="chip" onClick={() => { setVideo(id, url.trim()); setEditing(false) }}>Enregistrer</button>
          </div>
        ) : (
          <button className="btn link" onClick={() => { setUrl(video ?? ''); setEditing(true) }}>
            {video ? 'Changer la vidéo enregistrée' : 'Enregistrer une vidéo pour cet exercice'}
          </button>
        )}
      </section>

      {ex.pattern !== 'stretch' && ex.pattern !== 'cardio' && (
        <section className="card">
          <h2>Historique</h2>
          {h.length === 0 && <p className="muted">Aucune série validée pour ce profil.</p>}
          {h.length > 0 && (
            <>
              <Chart unit={weighted ? 'kg' : ex.unit === 's' ? 's' : 'rép.'}
                points={h.map((p) => ({ date: p.date, value: weighted ? p.top : p.best }))} />
              <ul className="plain">
                {h.slice(-10).reverse().map((p) => (
                  <li key={p.date}>
                    <span>{dateFr(p.date)}</span>
                    <span>{p.sets.map((x) => (x.w ? `${x.r}×${fmt(x.w)}` : `${x.r}`)).join(' · ')}{weighted ? ' kg' : ''}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </>
  )
}
