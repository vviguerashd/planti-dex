import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { t } from '../lib/theme'

// Email + contraseña (no magic link): la app se instala en el celular y un link
// por correo abriría Safari, no la app instalada. Mismo criterio que DuoFit.
// "¿Olvidaste tu contraseña?" sí usa enlace por correo: es algo de una vez.
const field = { display: 'block', width: '100%', padding: '12px 14px', fontSize: 16, border: `2px solid ${t.line}`, borderRadius: 10, background: t.surface, color: t.ink, marginTop: 6 }
const primary = { marginTop: 20, width: '100%', padding: 14, fontSize: 16, fontWeight: 700, borderRadius: 10, border: 0, background: t.brand, color: '#fff' }
const link = { marginTop: 16, background: 'none', border: 0, padding: 4, color: t.brand, fontSize: 15, fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }
const errStyle = { color: '#7a1c14', fontWeight: 600 }

function Shell({ children }) {
  return (
    <main style={{ padding: 24, maxWidth: 420, margin: '10vh auto 0', color: t.ink }}>
      <h1 style={{ fontFamily: t.pixelFont, fontSize: 20, lineHeight: 1.4, color: t.brand }}>Planti-dex</h1>
      {children}
    </main>
  )
}

export default function Login() {
  const [mode, setMode] = useState('login') // login | forgot | sent
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Correo o contraseña incorrectos.')
    setBusy(false)
  }

  async function sendReset(e) {
    e.preventDefault()
    if (!email) { setError('Escribe tu correo.'); return }
    setBusy(true); setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
    setBusy(false)
    if (error) setError(/rate|seconds/i.test(error.message)
      ? 'Ya se mandó un correo hace poco. Espera unos minutos y vuelve a intentar.'
      : 'No pude mandar el correo. Intenta más tarde.')
    else setMode('sent')
  }

  if (mode === 'sent') return (
    <Shell>
      <p role="status" style={{ marginTop: 20, fontSize: 17, lineHeight: 1.5 }}>
        Si <strong>{email}</strong> tiene cuenta, te llegó un correo con un enlace para poner una contraseña nueva. Ábrelo en este mismo celular.
      </p>
      <button type="button" onClick={() => { setMode('login'); setError(null) }} style={link}>Volver a entrar</button>
    </Shell>
  )

  const forgot = mode === 'forgot'
  return (
    <Shell>
      {forgot && <p style={{ marginTop: 16, lineHeight: 1.5 }}>Escribe tu correo y te mando un enlace para poner una contraseña nueva.</p>}
      <form onSubmit={forgot ? sendReset : submit} noValidate>
        <label style={{ display: 'block', marginTop: 20, fontWeight: 600 }}>Correo
          <input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} style={field} />
        </label>
        {!forgot && (
          <label style={{ display: 'block', marginTop: 16, fontWeight: 600 }}>Contraseña
            <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} style={field} />
          </label>
        )}
        {error && <p role="alert" style={errStyle}>{error}</p>}
        <button type="submit" disabled={busy} style={primary}>
          {forgot ? (busy ? 'Mandando…' : 'Mandar enlace') : (busy ? 'Entrando…' : 'Entrar')}
        </button>
      </form>
      <button type="button" onClick={() => { setMode(forgot ? 'login' : 'forgot'); setError(null) }} style={link}>
        {forgot ? 'Volver a entrar' : '¿Olvidaste tu contraseña?'}
      </button>
    </Shell>
  )
}

// Se muestra al abrir el enlace del correo: la sesión ya está activa, falta la contraseña nueva.
export function NewPassword({ onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function save(e) {
    e.preventDefault(); setError(null)
    if (password.length < 6) { setError('Usa al menos 6 caracteres.'); return }
    if (password !== confirm) { setError('Las dos contraseñas no coinciden.'); return }
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(/different/i.test(error.message)
      ? 'Esa es tu contraseña anterior. Elige otra.'
      : 'No pude guardarla. Abre otra vez el enlace del correo o pide uno nuevo.')
    else onDone()
  }

  return (
    <Shell>
      <p style={{ marginTop: 16, lineHeight: 1.5 }}>Pon tu contraseña nueva.</p>
      <form onSubmit={save} noValidate>
        <label style={{ display: 'block', marginTop: 20, fontWeight: 600 }}>Contraseña nueva
          <input type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} style={field} />
        </label>
        <label style={{ display: 'block', marginTop: 16, fontWeight: 600 }}>Repítela
          <input type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} style={field} />
        </label>
        {error && <p role="alert" style={errStyle}>{error}</p>}
        <button type="submit" disabled={busy} style={primary}>{busy ? 'Guardando…' : 'Guardar y entrar'}</button>
      </form>
    </Shell>
  )
}
