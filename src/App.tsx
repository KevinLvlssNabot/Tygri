import { useEffect, useState } from 'react'
import { getProfileId, getSettings, hasSettings, setProfileId, useStore } from './lib/store'
import Week from './pages/Week'
import Session from './pages/Session'
import Progress from './pages/Progress'
import { Library, ExercisePage } from './pages/Library'
import Settings from './pages/Settings'

function useRoute(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

const TABS = [
  { href: '#/', id: '', label: 'Semaine', icon: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4' },
  { href: '#/progres', id: 'progres', label: 'Progrès', icon: 'M4 19h16M6 15l4-5 4 3 5-7' },
  { href: '#/exos', id: 'exos', label: 'Exercices', icon: 'M3 12h18M6 8v8M18 8v8M9 6v12M15 6v12' },
  { href: '#/reglages', id: 'reglages', label: 'Réglages', icon: 'M5 7h14M5 12h14M5 17h14M9 5v4M15 10v4M8 15v4' },
]

export default function App() {
  useStore()
  const route = useRoute()
  const [page, a, b] = route
  const settings = getSettings()
  const profileId = getProfileId()

  if (!hasSettings()) return <main className="page"><Settings setup /></main>

  const inSession = page === 's'
  const tab = page === 'exo' ? 'exos' : page ?? ''

  return (
    <>
      {!inSession && (
        <header className="top">
          <strong className="brand">Salle</strong>
          <div className="seg" role="tablist" aria-label="Profil">
            {settings.profiles.map((p) => (
              <button key={p.id} role="tab" aria-selected={p.id === profileId}
                className={p.id === profileId ? 'on' : ''} onClick={() => setProfileId(p.id)}>
                {p.name}
              </button>
            ))}
          </div>
        </header>
      )}
      <main className="page">
        {page === 's' ? <Session week={Number(a)} sessionKey={b} profileId={profileId} />
          : page === 'progres' ? <Progress profileId={profileId} />
          : page === 'exos' ? <Library />
          : page === 'exo' ? <ExercisePage id={a} profileId={profileId} />
          : page === 'reglages' ? <Settings />
          : <Week profileId={profileId} week={page === 'w' ? Number(a) : undefined} />}
      </main>
      {!inSession && (
        <nav className="tabs">
          {TABS.map((t) => (
            <a key={t.id} href={t.href} className={(tab === 'w' ? '' : tab) === t.id ? 'on' : ''}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              {t.label}
            </a>
          ))}
        </nav>
      )}
    </>
  )
}
