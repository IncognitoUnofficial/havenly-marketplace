import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authApi } from '../api/auth'
import { ensureCsrfCookie } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const me = await authApi.me()
      setUser(me)
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    ensureCsrfCookie().finally(() => {
      refresh().finally(() => setLoading(false))
    })
  }, [refresh])

  // Re-sync the user when the tab regains focus, so things changed elsewhere
  // (e.g. host approval granted in the admin) show up without a full reload.
  useEffect(() => {
    if (!user) return
    const onFocus = () => refresh()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [user, refresh])

  const login = useCallback(async (data) => {
    const me = await authApi.login(data)
    setUser(me)
    return me
  }, [])

  const signup = useCallback(async (data) => {
    const me = await authApi.signup(data)
    setUser(me)
    return me
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refresh, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
