import { useEffect, useState } from 'react'
import { getProfileId, getSettings, hasSettings, useStore } from './lib/store'
import { ProfileBubbles, RestKeeper } from './components'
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
  { href: '#/', id: '', label: 'Semaine', icon: 'M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4' },
  { href: '#/progres', id: 'progres', label: 'Progrès', icon: 'M4 18l5-6 4 3 7-9M15 6h5v5' },
  { href: '#/exos', id: 'exos', label: 'Exercices', icon: 'M2.5 12h19M6 7.5v9M18 7.5v9M9.5 5v14M14.5 5v14' },
  { href: '#/reglages', id: 'reglages', label: 'Réglages', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5' },
]

export default function App() {
  useStore()
  const [page, a, b] = useRoute()
  const settings = getSettings()
  const profileId = getProfileId()
  const profileIndex = settings.profiles.findIndex((p) => p.id === profileId)

  // La couleur de l'application suit le profil affiché.
  useEffect(() => { document.documentElement.dataset.profile = String(profileIndex) }, [profileIndex])

  if (!hasSettings()) return <main className="page"><Settings setup /></main>

  const inSession = page === 's'
  const tab = page === 'exo' ? 'exos' : page === 'w' ? '' : page ?? ''

  return (
    <>
      <RestKeeper />
      <header className="top">
        {inSession ? <a className="back" href={`#/w/${a}`}>‹ Semaine</a>
          : page === 'exo' ? <button className="back" onClick={() => history.back()}>‹ Retour</button>
          : <a className="brand" href="#/" aria-label="Tygri, retour à la semaine"><i /><i /><i />Tygri</a>}
        <ProfileBubbles />
      </header>
      <main className="page">
        {page === 's' ? <Session key={`${profileId}:${a}:${b}`} week={Number(a)} sessionKey={b} profileId={profileId} />
          : page === 'progres' ? <Progress profileId={profileId} />
          : page === 'exos' ? <Library />
          : page === 'exo' ? <ExercisePage id={a} profileId={profileId} />
          : page === 'reglages' ? <Settings />
          : <Week profileId={profileId} week={page === 'w' ? Number(a) : undefined} />}
      </main>
      {!inSession && (
        <nav className="tabs" aria-label="Navigation">
          {TABS.map((t) => (
            <a key={t.id} href={t.href} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              <span>{t.label}</span>
            </a>
          ))}
        </nav>
      )}
    </>
  )
}
