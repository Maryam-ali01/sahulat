import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, clearToken, getToken } from '@/services/api'
import { isMockEnabled, loginRequest, registerRequest } from '@/services/authService'

const AuthContext = createContext(null)

const storageKey = 'sahulat_user'

function readStoredAccount() {
  try {
    const raw = localStorage.getItem(storageKey)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeStoredAccount(account) {
  try {
    if (account) {
      localStorage.setItem(storageKey, JSON.stringify(account))
    } else {
      localStorage.removeItem(storageKey)
    }
  } catch {
    return
  }
}

const demoUsers = {
  customer: {
    name: 'Maryam',
    avatar: null,
  },
  provider: {
    name: 'Ahmed Khan',
    avatar: null,
  },
  admin: {
    name: 'Admin',
    avatar: null,
  },
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(readStoredAccount)
  const [authLoading, setAuthLoading] = useState(!isMockEnabled && Boolean(getToken()))
  const [authError, setAuthError] = useState('')
  // Demo role only applies to signed-out previews (design-system pages). A signed-in
  // account always keeps its own role, so route guards cannot be bypassed.
  const [demoRole, setDemoRole] = useState('customer')
  const role = account?.role || demoRole

  useEffect(() => {
    if (isMockEnabled) return
    const token = getToken()
    if (!token) {
      writeStoredAccount(null)
      setAccount(null)
      setAuthLoading(false)
      return
    }

    let active = true
    api.get('/auth/me')
      .then(({ user }) => {
        if (!active) return
        writeStoredAccount(user)
        setAccount(user)
        setAuthError('')
      })
      .catch((error) => {
        if (!active) return
        setAuthError(error.message)
        if (error.status === 401) {
          clearToken()
          writeStoredAccount(null)
          setAccount(null)
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => {
    async function login(credentials) {
      const user = await loginRequest(credentials)
      writeStoredAccount(user)
      setAccount(user)
      return user
    }

    async function register(payload) {
      const user = await registerRequest(payload)
      writeStoredAccount(user)
      setAccount(user)
      return user
    }

    function logout() {
      clearToken()
      writeStoredAccount(null)
      setAccount(null)
      setDemoRole('customer')
    }

    function setRole(next) {
      if (!account) setDemoRole(next)
    }

    const user = account || demoUsers[role]

    return {
      role,
      setRole,
      user,
      account,
      isAuthenticated: Boolean(account),
      authLoading,
      authError,
      login,
      register,
      logout,
    }
  }, [role, account])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
