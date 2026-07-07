'use client'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// Get auth headers
export function getAuthHeaders() {
  if (typeof window === 'undefined') {
    return {}
  }

  const token = localStorage.getItem('rental_token')
  if (token) {
    return {
      'Authorization': `Bearer ${token}`
    }
  }
  return {}
}

// Check if authenticated
export function isAuthenticated() {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem('rental_token')
}

// Check user role
export function hasRole(requiredRole) {
  if (typeof window === 'undefined') return false
  const userStr = localStorage.getItem('rental_user')
  if (!userStr) return false
  const user = JSON.parse(userStr)
  return user.role === requiredRole || user.role === 'Admin'
}

// Require auth (for use in components)
export function requireAuth() {
  if (!isAuthenticated()) {
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
    return false
  }
  return true
}

// Require specific role
export function requireRole(role) {
  if (!requireAuth()) return false
  if (!hasRole(role)) {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('rental_user')
      const user = userStr ? JSON.parse(userStr) : null

      // Redirect to appropriate dashboard
      if (user?.role === 'Tenant') window.location.href = '/dashboard/my-bookings'
      else if (user?.role === 'Owner') window.location.href = '/dashboard/owner-home'
      else if (user?.role === 'Admin') window.location.href = '/dashboard/admin-home'
      else window.location.href = '/dashboard'
    }
    return false
  }
  return true
}

// Handle 401 errors
function handle401() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('rental_token')
    localStorage.removeItem('rental_user')
    window.location.href = '/login'
  }
}

// Generic API request
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`

  const config = {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  }

  // Don't manually set Content-Type for FormData
  if (!(config.body instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json'
  }

  try {
    const response = await fetch(url, config)

    // Handle 401
    if (response.status === 401) {
      handle401()
      throw new Error('Unauthorized')
    }

    // Parse JSON response
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'API request failed')
    }

    return data
  } catch (error) {
    throw error
  }
}

// Convenience methods
export async function apiGet(endpoint, options = {}) {
  return apiRequest(endpoint, { ...options, method: 'GET' })
}

export async function apiPost(endpoint, body, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body)
  })
}

export async function apiPatch(endpoint, body, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: 'PATCH',
    body: typeof body === 'string' ? body : JSON.stringify(body)
  })
}

export async function apiDelete(endpoint, options = {}) {
  return apiRequest(endpoint, { ...options, method: 'DELETE' })
}
