'use client'

import { getStoredToken, getStoredUser, syncUserWithBackend, useSession } from '@/lib/auth.client'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useEffect, useState, createContext, useContext } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)

  // Get Better Auth session
  const session = useSession()
  const isBetterAuthAuthenticated = session.data?.user

  useEffect(() => {
    const initializeAuth = async () => {
      // 1. Check localStorage first
      const storedToken = getStoredToken()
      const storedUser = getStoredUser()

      if (storedToken && storedUser) {
        // User has JWT in localStorage - use it
        setToken(storedToken)
        setUser(storedUser)
        setLoading(false)
        return
      }

      // 2. No JWT but Better Auth session exists (Google login case)
      if (isBetterAuthAuthenticated && !syncing) {
        setSyncing(true)
        try {
          // Sync with backend to get JWT
          const syncData = await syncUserWithBackend(session.data)

          if (syncData?.token && syncData?.user) {
            // Save JWT to localStorage
            localStorage.setItem('rental_token', syncData.token)
            localStorage.setItem('rental_user', JSON.stringify(syncData.user))

            setToken(syncData.token)
            setUser(syncData.user)
          } else {
            // Sync failed - sign out from Better Auth
            console.warn('Backend sync failed - clearing session')
          }
        } catch (error) {
          console.error('Auth sync error:', error)
        } finally {
          setSyncing(false)
        }
      }

      setLoading(false)
    }

    initializeAuth()
  }, [isBetterAuthAuthenticated, session.data, syncing])

  const logout = async () => {
    try {
      // Try to clear Better Auth session (non-blocking)
      try {
        const { signOut } = await import('@/lib/auth.client')
        await signOut()
      } catch {
        // Ignore - user may have logged in via email/password only
      }

      // Clear localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rental_token')
        localStorage.removeItem('rental_user')
      }

      setUser(null)
      setToken(null)
      toast.success('Logged out successfully')
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Error logging out')
    }
  }

  const updateUser = (userData) => {
    setUser(userData)
    if (typeof window !== 'undefined') {
      localStorage.setItem('rental_user', JSON.stringify(userData))
    }
  }

  const refreshUser = () => {
    const storedUser = getStoredUser()
    if (storedUser) {
      setUser(storedUser)
    }
  }

  const login = (token, userData) => {
    setToken(token)
    setUser(userData)
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      syncing,
      isAuthenticated: !!user,
      logout,
      login,
      updateUser,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
