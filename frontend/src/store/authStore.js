import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../api/axios'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (username, password) => {
        set({ isLoading: true, error: null })
        try {
          const response = await api.post('/api/auth/token/', { username, password })
          const { access, refresh } = response.data
          
          set({ token: access, refreshToken: refresh })
          
          const profileResponse = await api.get('/api/auth/profile/', {
            headers: { Authorization: `Bearer ${access}` }
          })
          
          set({
            user: profileResponse.data,
            isAuthenticated: true,
            isLoading: false
          })
          
          return { success: true }
        } catch (error) {
          set({
            isLoading: false,
            error: error.response?.data?.detail || 'Ошибка входа'
          })
          return { success: false, error: error.response?.data?.detail || 'Ошибка входа' }
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null })
        try {
          await api.post('/api/auth/register/', userData)
          return await get().login(userData.username, userData.password)
        } catch (error) {
          set({
            isLoading: false,
            error: error.response?.data || 'Ошибка регистрации'
          })
          return { success: false, error: error.response?.data || 'Ошибка регистрации' }
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false
        })
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get()
        if (!refreshToken) return false

        try {
          const response = await api.post('/api/auth/token/refresh/', {
            refresh: refreshToken
          })
          set({ token: response.data.access })
          return true
        } catch (error) {
          get().logout()
          return false
        }
      },

      updateProfile: async (data) => {
        try {
          const response = await api.put('/api/auth/profile/', data)
          set({ user: response.data })
          return { success: true }
        } catch (error) {
          return { success: false, error: error.response?.data || 'Ошибка обновления профиля' }
        }
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)

export default useAuthStore
