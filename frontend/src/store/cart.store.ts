/**
 * Cart store — manages both the authenticated server cart and the unauthenticated guest cart.
 *
 * - **Server cart** (`serverCart`): synced with the backend via `cartService`. Used when the
 *   user is logged in. Actions (`addItem`, `updateItem`, `removeItem`, `clearCart`) call the API.
 * - **Guest cart** (`guestItems`): stored locally in localStorage via Zustand `persist`.
 *   Used before login. Actions (`addGuestItem`, `updateGuestItem`, `removeGuestItem`) are
 *   synchronous and never hit the backend.
 *
 * `getItems()` returns the correct list depending on which cart is active.
 * Coupon state is shared between both modes and persisted across page reloads.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cartService } from '@/services/cart.service'
import type { Cart, CartItem } from '@/types'
import toast from 'react-hot-toast'

interface CartStore {
  serverCart: Cart | null
  guestItems: CartItem[]
  couponCode: string | null
  couponDiscount: number
  isLoading: boolean

  fetchCart: () => Promise<void>
  addItem: (productId: string, productName: string, quantity?: number, variantId?: string) => Promise<void>
  updateItem: (itemId: string, quantity: number) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  clearCart: () => Promise<void>
  addGuestItem: (item: CartItem) => void
  removeGuestItem: (id: string) => void
  updateGuestItem: (id: string, quantity: number) => void
  clearGuestCart: () => void
  applyCoupon: (code: string) => void
  removeCoupon: () => void

  getItems: () => CartItem[]
  getSubtotal: () => number
  getTotal: (shipping?: number) => number
  getItemCount: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      serverCart: null,
      guestItems: [],
      couponCode: null,
      couponDiscount: 0,
      isLoading: false,

      fetchCart: async () => {
        set({ isLoading: true })
        try {
          const res = await cartService.getCart()
          set({ serverCart: res.data.data, isLoading: false })
        } catch {
          set({ isLoading: false })
        }
      },

      addItem: async (productId, productName, quantity = 1, variantId) => {
        try {
          const res = await cartService.addItem({ productId, quantity, variantId })
          set({ serverCart: res.data.data })
          toast.success(`${productName} added to cart`)
        } catch (e: any) {
          toast.error(e.response?.data?.message || 'Failed to add to cart')
          throw e
        }
      },

      updateItem: async (itemId, quantity) => {
        try {
          const res = await cartService.updateItem(itemId, { quantity })
          set({ serverCart: res.data.data })
        } catch {
          toast.error('Failed to update cart')
        }
      },

      removeItem: async (itemId) => {
        try {
          const res = await cartService.removeItem(itemId)
          set({ serverCart: res.data.data })
        } catch {
          toast.error('Failed to remove item')
        }
      },

      clearCart: async () => {
        try { await cartService.clearCart() } catch {}
        set({ serverCart: null, guestItems: [], couponCode: null })
      },

      addGuestItem: (item) => set(s => {
        const existing = s.guestItems.find(i => i.productId === item.productId && i.variantId === item.variantId)
        if (existing) {
          return {
            guestItems: s.guestItems.map(i => i.id === existing.id
              ? { ...i, quantity: i.quantity + item.quantity, subTotal: i.price * (i.quantity + item.quantity) }
              : i)
          }
        }
        return { guestItems: [...s.guestItems, item] }
      }),

      removeGuestItem: (id) => set(s => ({ guestItems: s.guestItems.filter(i => i.id !== id) })),

      updateGuestItem: (id, quantity) => set(s => ({
        guestItems: quantity <= 0
          ? s.guestItems.filter(i => i.id !== id)
          : s.guestItems.map(i => i.id === id ? { ...i, quantity, subTotal: i.price * quantity } : i)
      })),

      clearGuestCart: () => set({ guestItems: [], couponCode: null }),

      applyCoupon: (code) => {
        const COUPON_MAP: Record<string, number> = { 'KECHMARA10': 0.10, 'KECHMARA20': 0.20 }
        const discount = COUPON_MAP[code.toUpperCase()] ?? 0
        if (discount > 0) {
          set({ couponCode: code, couponDiscount: discount })
          toast.success(`Coupon applied — ${discount * 100}% off!`)
        } else {
          toast.error('Invalid coupon code')
        }
      },

      removeCoupon: () => set({ couponCode: null, couponDiscount: 0 }),

      getItems: () => {
        const { serverCart, guestItems } = get()
        return serverCart ? serverCart.items : guestItems
      },
      getSubtotal: () => get().getItems().reduce((sum, i) => sum + i.subTotal, 0),
      getTotal:    (shipping = 0) => get().getSubtotal() + shipping,
      getItemCount:() => get().getItems().reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: 'km-cart',
      partialize: (s) => ({ guestItems: s.guestItems, couponCode: s.couponCode, couponDiscount: s.couponDiscount }),
    }
  )
)
