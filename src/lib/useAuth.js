import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// El enlace de "olvidé mi contraseña" llega con #...type=recovery. Se lee al cargar
// el módulo, antes de que supabase-js limpie la URL.
const recoveryInUrl = typeof window !== 'undefined' && /type=recovery/.test(window.location.hash)

// undefined = cargando · null = sin sesión · objeto = sesión
export function useAuth() {
  const [session, setSession] = useState(undefined)
  const [recovery, setRecovery] = useState(recoveryInUrl)
  useEffect(() => {
    if (!supabase) { setSession(null); return }
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      setSession(s ?? null)
    })
    return () => sub.subscription.unsubscribe()
  }, [])
  return { session, recovery, endRecovery: () => setRecovery(false) }
}
