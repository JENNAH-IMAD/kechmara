import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UiStore {
  mobileMenuOpen: boolean
  cartDrawerOpen: boolean
  theme: 'dark' | 'light'
  setMobileMenu: (v: boolean) => void
  setCartDrawer: (v: boolean) => void
  toggleTheme: () => void
}

export const useUiStore = create<UiStore>()(
  persist(
    (set, get) => ({
      mobileMenuOpen: false,
      cartDrawerOpen: false,
      theme: 'dark',
      setMobileMenu: (v) => set({ mobileMenuOpen: v }),
      setCartDrawer: (v) => set({ cartDrawerOpen: v }),
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark'
        set({ theme: next })
        const root = document.documentElement
        root.classList.remove('dark', 'light')
        root.classList.add(next)
      },
    }),
    { name: 'km-ui', partialize: (s) => ({ theme: s.theme }) },
  ),
)
