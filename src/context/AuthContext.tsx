import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, backendMode } from '@/lib/api'
import { resetDB } from '@/lib/store'
import type { Profile } from '@/lib/types'

interface AuthValue {
  user: Profile | null
  ready: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
  resetDemoData: () => void
}
const AuthCtx = createContext<AuthValue>({
  user: null, ready: false, refresh: async () => {}, signOut: async () => {}, resetDemoData: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null)
  const [ready, setReady] = useState(false)
  const refresh = useCallback(async () => {
    try { setUser(await api.currentUser()) } catch { setUser(null) }
  }, [])
  useEffect(() => { refresh().finally(() => setReady(true)) }, [refresh])
  const signOut = useCallback(async () => { await api.signOut(); setUser(null) }, [])
  const resetDemoData = useCallback(() => { resetDB(); setUser(null); location.reload() }, [])
  const value = useMemo(() => ({ user, ready, refresh, signOut, resetDemoData }), [user, ready, refresh, signOut, resetDemoData])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
export const useAuth = () => useContext(AuthCtx)
export { backendMode }
