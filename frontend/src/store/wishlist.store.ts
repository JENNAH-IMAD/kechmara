import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '@/types'
import toast from 'react-hot-toast'

interface WishlistStore {
  items: Product[]
  toggle: (product: Product) => void
  isInWishlist: (id: string) => boolean
  clear: () => void
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      toggle: (product) => {
        const inList = get().isInWishlist(product.id)
        if (inList) {
          set((s) => ({ items: s.items.filter((i) => i.id !== product.id) }))
          toast('Removed from wishlist')
        } else {
          set((s) => ({ items: [...s.items, product] }))
          toast.success('Added to wishlist ♡')
        }
      },

      isInWishlist: (id) => get().items.some((i) => i.id === id),

      clear: () => set({ items: [] }),
    }),
    { name: 'ae-wishlist' },
  ),
)
