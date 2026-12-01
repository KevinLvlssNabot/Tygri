import { useState, useSyncExternalStore } from 'react'
import { getAll, getSettings, replaceAll, saveSettings, type Rec } from '../lib/store'
import { getSyncStatus, signIn, signOut, subscribeSync, syncConfigured, syncNow } from '../lib/sync'
import { HOME_FOCUS, homeFocusOf, mondayOf, type Settings as S } from '../lib/plan'
import { Chips, Stepper } from '../components'

export default function Settings({ setup }: { setup?: boolean }) {
  const stored = getSettings()
  const [draft, setDraft] = useState<S>(stored)
  const s = setup ? draft : stored
  const set = (patch: Partial<S>) => (setup ? setDraft({ ...draft, ...patch }) : saveSettings({ ...stored, ...patch }))
  const setProfile = (i: number, patch: Partial<S['profiles'][number]>) =>
    set({ profiles: s.profiles.map((p, j) => (j === i ? { ...p, ...patch } : p)) })

  return (
    <>
      <h1>{setup ? 'Bienvenue' : 'Réglages'}</h1>
      {setup && <p className="muted">Réglez votre semaine. Vous pouvez changer ces valeurs plus tard.</p>}

      <section className="panel">
        <h2>Profils</h2>
        {s.profiles.map((p, i) => (
          <div key={p.id} className={`profile p${i}`}>
            <label className="field"><span>Prénom</span>
              <input value={p.name} onChange={(e) => setProfile(i, { name: e.target.value })} /></label>
            <Stepper label="Séances maison par semaine" value={p.homeSessions} min={0} max={3} onChange={(n) => setProfile(i, { homeSessions: n })} />
            {p.homeSessions > 0 && (
              <>
                <p className="muted small">Thème de la séance maison</p>
                <Chips label={`Thème de la séance maison de ${p.name}`} options={HOME_FOCUS} value={homeFocusOf(p)} onChange={(homeFocus) => setProfile(i, { homeFocus })} />
              </>
            )}
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Semaine à la salle</h2>
        <Stepper label="Séances de musculation" value={s.strengthSessions} min={0} max={6} onChange={(n) => set({ strengthSessions: n })} />
        <Stepper label="Séances de cardio" value={s.cardioSessions} min={0} max={3} onChange={(n) => set({ cardioSessions: n })} />
        <Stepper label="Durée d'un bloc (semaines)" value={s.blockWeeks} min={2} max={8} onChange={(n) => set({ blockWeeks: n })} />
        <p className="muted">Les exercices changent à chaque bloc. Dans un bloc, les exercices restent les mêmes : vous pouvez ainsi progresser en charge.</p>
        {!setup && (
          <label className="field"><span>Début du programme</span>
            <input type="date" value={s.startDate} onChange={(e) => e.target.value && set({ startDate: mondayOf(e.target.value) })} /></label>
        )}
      </section>

      {setup ? (
        <button className="btn" onClick={() => { window.scrollTo(0, 0); saveSettings({ ...draft, profiles: draft.profiles.map((p, i) => ({ ...p, name: p.name.trim() || `Profil ${i + 1}` })) }) }}>
          Commencer
        </button>
      ) : (
        <><Sync /><Backup /></>
      )}
      {setup && syncConfigured && <Sync />}
    </>
  )
}

function Sync() {
  const st = useSyncExternalStore(subscribeSync, getSyncStatus)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState<string>()
  const [busy, setBusy] = useState(false)
  const go = async (create: boolean) => { setBusy(true); setMsg(await signIn(email.trim(), password, create)); setBusy(false) }

  return (
    <section className="panel">
      <h2>Synchronisation</h2>
      {st.state === 'off' ? (
        <p className="muted">La synchronisation n'est pas configurée. Les données restent sur ce téléphone. Le fichier README explique la configuration.</p>
      ) : st.state === 'signedOut' ? (
        <>
          <p className="muted">Utilisez le même compte sur vos 2 téléphones. Si vous avez déjà un compte, connectez-vous avant la première séance.</p>
          <label className="field"><span>E-mail</span><input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="field"><span>Mot de passe</span><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <div className="row">
            <button className="btn" disabled={busy || !email || !password} onClick={() => go(false)}>Se connecter</button>
            <button className="btn ghost" disabled={busy || !email || password.length < 6} onClick={() => go(true)}>Créer le compte</button>
          </div>
          {msg && <p className="note">{msg}</p>}
        </>
      ) : (
        <>
          <p>Compte : <b>{st.email}</b></p>
          <p className={st.state === 'error' ? 'note danger' : 'muted'}>
            {st.state === 'syncing' ? 'Synchronisation en cours…'
              : st.state === 'error' ? `Erreur : ${st.error}. Les données restent sur ce téléphone. L'application essaie de nouveau plus tard.`
              : `Dernière synchronisation : ${st.last ? new Date(st.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—'}`}
          </p>
          <div className="row">
            <button className="btn ghost" onClick={() => void syncNow()}>Synchroniser</button>
            <button className="btn link" onClick={() => void signOut()}>Se déconnecter</button>
          </div>
        </>
      )}
    </section>
  )
}

function Backup() {
  const [msg, setMsg] = useState<string>()
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(getAll(), null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `tygri-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (file?: File) => {
    if (!file) return
    try {
      const records = JSON.parse(await file.text()) as Rec[]
      if (!Array.isArray(records) || records.some((r) => !r.id || !r.kind)) throw new Error()
      if (confirm(`Remplacer les données de ce téléphone par ${records.length} enregistrements ?`)) { replaceAll(records); setMsg('Import terminé.') }
    } catch { setMsg('Ce fichier n\'est pas une sauvegarde valide.') }
  }
  return (
    <section className="panel">
      <h2>Sauvegarde</h2>
      <div className="row">
        <button className="btn ghost" onClick={exportJson}>Exporter</button>
        <label className="btn ghost">Importer<input type="file" accept="application/json" hidden onChange={(e) => void importJson(e.target.files?.[0])} /></label>
      </div>
      {msg && <p className="note">{msg}</p>}
    </section>
  )
}
