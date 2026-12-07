// Alta de una planta nueva (/nueva). Pensado para las de temporada: cempasúchil, nochebuenas, etc.
// El id se asigna solo (siguiente P##) y nunca cambia. Si la planta lleva sticker, ese id es el que se graba.
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { ZONES } from '../lib/zones'
import { t } from '../lib/theme'

const TRACKING = [['temporal', 'De temporada'], ['mascota', 'Planta de casa'], ['esqueje', 'Esqueje'], ['zona', 'Parte de una zona']]

export function nextPlantId(plants) {
  const n = Math.max(0, ...plants.map(p => parseInt(p.id.slice(1), 10)).filter(Number.isFinite)) + 1
  return 'P' + String(n).padStart(2, '0')
}

export default function NewPlant({ plants, allIds, onBack, onSaved, demoSave }) {
  const id = nextPlantId(allIds.map(i => ({ id: i })))
  const [f, setF] = useState({ name: '', species: '', zone: 'jardin', tracking: 'temporal', location_note: '', medium: '', light: '',
    water_interval_days: 3, care_action: 'watered', toxic_pets: '', frost_sensitive: false, indoor: false, notes: '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))

  async function save(e) {
    e.preventDefault()
    if (!f.name.trim()) { setMsg('Ponle un nombre a la planta.'); return }
    const row = { ...f, id, name: f.name.trim(), toxic_pets: f.toxic_pets || null, water_interval_days: Number(f.water_interval_days) || 7 }
    if (demoSave) { setMsg(`Modo demo: ${id} no se guarda.`); return }
    setBusy(true); setMsg('')
    const { error } = await supabase.from('plants').insert(row)
    setBusy(false)
    if (error) { setMsg(`No se guardó: ${error.message}`); return }
    setMsg(`Listo: ${row.name} es ${id}.`); onSaved()
  }

  const field = { display: 'grid', gap: 4 }
  const input = { padding: '10px 12px', fontSize: 16, borderRadius: 10, border: `2px solid ${t.line}`, background: t.surface, color: t.ink }
  return (
    <main style={{ maxWidth: 520, margin: '0 auto', padding: '12px 16px 40px', color: t.ink }}>
      <button onClick={onBack} style={{ padding: '8px 12px', fontSize: 14, fontWeight: 700, borderRadius: 12, border: `2px solid ${t.brand}`, background: t.surface, color: t.brand, cursor: 'pointer' }}>← Volver</button>
      <h1 style={{ fontSize: 22, margin: '16px 0 4px' }}>Nueva planta</h1>
      <p style={{ margin: 0, color: t.inkMuted }}>Será la <b style={{ fontFamily: t.pixelFont, fontSize: 12 }}>#{id}</b>. Mientras no tenga dibujo propio, sale con una maceta genérica.</p>
      <form onSubmit={save} style={{ display: 'grid', gap: 14, marginTop: 16 }}>
        <label style={field}><span style={{ fontWeight: 700 }}>Nombre</span>
          <input id="np-name" style={input} value={f.name} onChange={e => set('name', e.target.value)} placeholder="Nochebuena blanca" /></label>
        <label style={field}><span style={{ fontWeight: 700 }}>Especie <span style={{ fontWeight: 400, color: t.inkMuted }}>(opcional)</span></span>
          <input id="np-species" style={input} value={f.species} onChange={e => set('species', e.target.value)} /></label>
        <label style={field}><span style={{ fontWeight: 700 }}>Zona</span>
          <select id="np-zone" style={input} value={f.zone} onChange={e => set('zone', e.target.value)}>{ZONES.map(z => <option key={z.id} value={z.id}>{z.label}</option>)}</select></label>
        <label style={field}><span style={{ fontWeight: 700 }}>¿Dónde exactamente?</span>
          <input id="np-loc" style={input} value={f.location_note} onChange={e => set('location_note', e.target.value)} placeholder="Junto a la entrada de la casita" /></label>
        <label style={field}><span style={{ fontWeight: 700 }}>Tipo</span>
          <select id="np-tracking" style={input} value={f.tracking} onChange={e => set('tracking', e.target.value)}>{TRACKING.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label style={field}><span style={{ fontWeight: 700 }}>¿Cómo se cuida?</span>
          <select id="np-care" style={input} value={f.care_action} onChange={e => set('care_action', e.target.value)}>
            <option value="watered">Se riega (tierra)</option><option value="water_changed">Vive en agua (se rellena)</option></select></label>
        <label style={field}><span style={{ fontWeight: 700 }}>Cada cuántos días</span>
          <input id="np-days" style={input} type="number" min="1" max="90" inputMode="numeric" value={f.water_interval_days} onChange={e => set('water_interval_days', e.target.value)} /></label>
        <label style={field}><span style={{ fontWeight: 700 }}>Para Gala</span>
          <select id="np-toxic" style={input} value={f.toxic_pets} onChange={e => set('toxic_pets', e.target.value)}>
            <option value="">No es tóxica</option><option value="irritante">Irritante</option><option value="si">Tóxica</option></select></label>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input id="np-frost" type="checkbox" checked={f.frost_sensitive} onChange={e => set('frost_sensitive', e.target.checked)} style={{ width: 22, height: 22 }} />
          <span>Sufre con el frío: avísame cuando vaya a helar</span></label>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input id="np-indoor" type="checkbox" checked={f.indoor} onChange={e => set('indoor', e.target.checked)} style={{ width: 22, height: 22 }} />
          <span>Vive bajo techo (no se moja con la lluvia)</span></label>
        <label style={field}><span style={{ fontWeight: 700 }}>Notas <span style={{ fontWeight: 400, color: t.inkMuted }}>(opcional)</span></span>
          <textarea id="np-notes" style={{ ...input, minHeight: 70 }} value={f.notes} onChange={e => set('notes', e.target.value)} /></label>
        <button type="submit" disabled={busy} style={{ padding: 14, fontSize: 16, fontWeight: 700, borderRadius: 12, border: 0, background: t.brand, color: '#fff', cursor: 'pointer' }}>Agregar planta</button>
        <p role="status" style={{ minHeight: 24, margin: 0, fontWeight: 600 }}>{msg}</p>
      </form>
    </main>
  )
}
