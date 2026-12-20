import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from './lib/supabase'
import { useAuth } from './lib/useAuth'
import { readCache, writeCache, clearCache } from './lib/cache'
import { parseRoute, go } from './lib/route'
import Login, { NewPassword } from './components/Login'
import Home from './components/Home'
import PlantSheet from './components/PlantSheet'
import ZoneSheet from './components/ZoneSheet'
import CompostSheet from './components/CompostSheet'
import NewPlant from './components/NewPlant'
import Loading from './components/Loading'
import { t } from './lib/theme'
import { demo } from './lib/demo'

export default function App() {
  const { session, recovery, endRecovery } = useAuth()
  const cached = readCache()
  const [data, setData] = useState(cached)        // { plants, logs, members } o null
  const [error, setError] = useState(null)
  const [route, setRoute] = useState(parseRoute())

  const load = useCallback(async () => {
    const [p, l, m, b, c] = await Promise.all([
      supabase.from('plants').select('*').order('id'),
      supabase.from('care_log').select('*').order('done_at', { ascending: false }).limit(2000),
      supabase.from('household_members').select('*'),
      supabase.from('compost_bins').select('*').eq('active', true).order('id'),
      supabase.from('compost_log').select('*').order('done_at', { ascending: false }).limit(500),
    ])
    const err = p.error || l.error || m.error
    if (err) { setError(err.message); return }
    // Si la migración 007 aún no corre, la app sigue funcionando sin lombricomposta.
    const fresh = { plants: p.data.filter(x => x.active !== false), allIds: p.data.map(x => x.id), logs: l.data, members: Object.fromEntries(m.data.map(x => [x.user_id, x.display_name])),
      bins: b.error ? [] : b.data, compostLogs: c.error ? [] : c.data }
    setData(fresh); writeCache(fresh); setError(null)
  }, [])

  useEffect(() => { if (session) load() }, [session, load])
  useEffect(() => { if (session === null) { clearCache(); setData(null) } }, [session])
  useEffect(() => {
    const onPop = () => setRoute(parseRoute())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const nav = path => { go(path); setRoute(parseRoute()); window.scrollTo(0, 0) }

  if (!supabaseConfigured) return <Demo route={route} nav={nav} />
  if (session === undefined) return <Loading />
  if (!session) return <Login />
  if (recovery) return <NewPassword onDone={endRecovery} />
  if (error && !data) return <Notice>No pude leer los datos: {error}. ¿Tu cuenta ya está en household_members?</Notice>
  if (!data) return <Loading />

  return <Screen route={route} nav={nav} {...data} onSaved={load} />
}

function Screen({ route, nav, plants, allIds, logs, members, bins = [], compostLogs = [], onSaved, demoSave }) {
  const common = { logs, members, onSaved, demoSave, onBack: () => nav('/') }
  const open = id => nav(id.startsWith('L') ? `/l/${id}` : `/p/${id}`)
  if (route.kind === 'new') return <NewPlant plants={plants} allIds={allIds || plants.map(p => p.id)} {...common} />
  if (route.kind === 'compost') {
    const bin = bins.find(b => b.id === route.id)
    if (bin) return <CompostSheet bin={bin} compostLogs={compostLogs} {...common} />
  }
  if (route.kind === 'plant') {
    const plant = plants.find(p => p.id === route.id)
    if (plant) return <PlantSheet plant={plant} {...common} onRetired={() => { onSaved(); nav('/') }} />
  }
  if (route.kind === 'zone') {
    const inZone = plants.filter(p => p.zone === route.id)
    if (inZone.length) return <ZoneSheet zone={route.id} plants={inZone} {...common} onOpen={id => nav(`/p/${id}`)} />
  }
  if (route.kind === 'rain') {
    const soil = plants.filter(p => p.care_action === 'watered')
    return <ZoneSheet mode="rain" plants={soil} {...common} onOpen={id => nav(`/p/${id}`)} />
  }
  return <Home plants={plants} logs={logs} bins={bins} compostLogs={compostLogs} onOpen={open} onOpenZone={z => nav(`/z/${z}`)} onRain={() => nav('/lluvia')} onNew={() => nav('/nueva')} />
}

function Notice({ children }) {
  return <main style={{ padding: 24, maxWidth: 520, margin: '0 auto', color: t.ink, lineHeight: 1.5 }}><p>{children}</p></main>
}

// Sin Supabase: mismas pantallas con datos de ejemplo en memoria.
function Demo({ route, nav }) {
  const [logs, setLogs] = useState(demo.logs)
  const [compostLogs, setCompostLogs] = useState(demo.compostLogs)
  const demoSave = (entries, kind) => (kind === 'compost' ? setCompostLogs : setLogs)(l => [...entries.map((e, i) => ({ id: 'n' + l.length + i, done_by: 'demo-vic', note: null, ...e })), ...l])
  return (
    <>
      <p style={{ margin: 0, padding: '6px 16px', background: '#fdebb3', color: '#5c3d00', fontSize: 13, fontWeight: 600 }}>Modo demo: datos de ejemplo, nada se guarda.</p>
      <Screen route={route} nav={nav} plants={demo.plants} allIds={[...demo.plants.map(p => p.id), 'P23', 'P27']} logs={logs} members={demo.members} bins={demo.bins} compostLogs={compostLogs} onSaved={() => {}} demoSave={demoSave} />
    </>
  )
}
