'use client'

import { createAuthClient } from "better-auth/react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
const AUTH_URL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

export const authClient = createAuthClient({
  baseURL: AUTH_URL,
  fetchOptions: {
    credentials: 'include'
  }
})

// Extract helpers
const {
  signIn,
  signOut,
  useSession
} = authClient

// Backend sync function for OAuth users
async function syncUserWithBackend(sessionData) {
  try {
    if (!sessionData?.user) {
      console.error('No session data available')
      return null
    }

    const response = await fetch(`${API_URL}/users/sync-user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: sessionData.user.name,
        email: sessionData.user.email,
        photo: sessionData.user.image || sessionData.user.photo,
        provider: 'google',
        role: 'Tenant' // Always default to Tenant for Google users
      })
    })

    if (!response.ok) {
      console.error('Backend sync failed')
      return null
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Sync error:', error)
    return null
  }
}

// Email/Password Login - Direct to backend
export async function signInWithEmail(email, password) {
  try {
    const response = await fetch(`${API_URL}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      return { success: false, error: data.message || 'Login failed' }
    }

    // Save JWT token and user data
    saveAuthData(data.token, data.user)

    return { success: true, data }
  } catch (error) {
    return { success: false, error: error.message || 'Login failed' }
  }
}

// Email/Password Registration - Direct to backend
export async function signUpWithEmail(data) {
  try {
    const response = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role || 'Tenant',
        photo: data.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.email}`
      })
    })

    const responseData = await response.json()

    if (!response.ok || !responseData.success) {
      return { success: false, error: responseData.message || 'Registration failed' }
    }

    // Save JWT token and user data
    saveAuthData(responseData.token, responseData.user)

    return { success: true, data: responseData }
  } catch (error) {
    return { success: false, error: error.message || 'Registration failed' }
  }
}

// Google Sign In - Start Better Auth OAuth flow
export async function signInWithGoogle() {
  try {
    const result = await signIn.social({
      provider: 'google',
      callbackURL: '/dashboard'
    })

    if (result.error) {
      return { success: false, error: result.error.message }
    }

    // Google login redirects - sync will happen in AuthProvider after redirect
    return { success: true, data: result.data }
  } catch (error) {
    return { success: false, error: error.message || 'Google login failed' }
  }
}

// Logout
export async function logout() {
  try {
    await signOut()
    clearAuthData()
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// Storage helpers
export function saveAuthData(token, user) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('rental_token', token)
    localStorage.setItem('rental_user', JSON.stringify(user))
  }
}

export function clearAuthData() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('rental_token')
    localStorage.removeItem('rental_user')
  }
}

export function getStoredToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('rental_token')
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null
  const userStr = localStorage.getItem('rental_user')
  return userStr ? JSON.parse(userStr) : null
}

// Get current Better Auth session user (for OAuth sync)
export async function getCurrentSessionUser() {
  try {
    const session = await authClient.useSession()
    return session?.data?.user || null
  } catch {
    return null
  }
}

// Export session hook and sync function
export { useSession, syncUserWithBackend }
