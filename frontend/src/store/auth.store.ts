/**
 * Auth store — persists the authenticated user session across page reloads.
 *
 * Tokens are also mirrored to `localStorage` via `localSet`/`localRemove` so that
 * the Axios interceptor in `api.ts` can read them synchronously on every request
 * without having to subscribe to Zustand.
 *
 * - `setAuth(user, token, refreshToken)` — called after login / register / token refresh.
 * - `logout()` — clears Zustand state and removes tokens from localStorage.
 * - `setUser(user)` — lightweight update used after profile edits.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { TOKEN_KEY, REFRESH_TOKEN_KEY } from '@/constants'
import { localRemove, localSet } from '@/utils'

interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string, refreshToken: string) => void
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token, refreshToken) => {
        localSet(TOKEN_KEY, token)
        localSet(REFRESH_TOKEN_KEY, refreshToken)
        set({ user, token, isAuthenticated: true })
      },

      logout: () => {
        localRemove(TOKEN_KEY)
        localRemove(REFRESH_TOKEN_KEY)
        set({ user: null, token: null, isAuthenticated: false })
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'km-auth',
      partialize: (s) => ({ user: s.user, token: s.token, isAuthenticated: s.isAuthenticated }),
    },
  ),
)
