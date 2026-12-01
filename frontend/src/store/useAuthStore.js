import { create } from 'zustand'
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserPreferences,
} from '../services/auth.service'

function extractErrorMessage(err, fallback) {
  if (!err?.response) {
    return 'Unable to connect to the server. Please make sure the backend is running and try again.'
  }

  const data = err.response.data
  if (data?.message) {
    return data.message
  }

  if (err.response.status >= 500) {
    return 'Server error. Please try again later.'
  }

  return err?.message || fallback
}

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  isSubmitting: false,
  error: null,
  successMessage: null,

  clearMessages: () => set({ error: null, successMessage: null }),

  /**
   * Hydrates user session from the HTTP-only cookie via GET /api/auth/me.
   */
  checkAuth: async () => {
    set({ isCheckingAuth: true })
    try {
      const res = await fetchCurrentUser()
      set({
        user: res.data?.user || null,
        isAuthenticated: Boolean(res.data?.user),
        isCheckingAuth: false,
      })
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isCheckingAuth: false,
      })
    }
  },

  register: async (payload) => {
    set({ isSubmitting: true, error: null, successMessage: null })
    try {
      const res = await registerUser(payload)
      set({
        user: res.data?.user || null,
        isAuthenticated: Boolean(res.data?.user),
        isSubmitting: false,
        successMessage: res.message || 'Account created successfully',
      })
      return { ok: true, message: res.message }
    } catch (err) {
      const message = extractErrorMessage(err, 'Registration failed')
      set({ isSubmitting: false, error: message })
      return { ok: false, message }
    }
  },

  login: async (payload) => {
    set({ isSubmitting: true, error: null, successMessage: null })
    try {
      const res = await loginUser(payload)
      set({
        user: res.data?.user || null,
        isAuthenticated: Boolean(res.data?.user),
        isSubmitting: false,
        successMessage: res.message || 'Signed in successfully',
      })
      return { ok: true, message: res.message }
    } catch (err) {
      const message = extractErrorMessage(err, 'Invalid email or password')
      set({ isSubmitting: false, error: message })
      return { ok: false, message }
    }
  },

  logout: async () => {
    set({ isSubmitting: true, error: null, successMessage: null })
    try {
      await logoutUser()
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isSubmitting: false,
      })
    }
  },

  updatePreferences: async (payload) => {
    try {
      const res = await updateUserPreferences(payload)
      set({ user: res.data?.user || null })
      return { ok: true, message: res.message }
    } catch (err) {
      return {
        ok: false,
        message: extractErrorMessage(err, 'Failed to update preferences'),
      }
    }
  },
}))
