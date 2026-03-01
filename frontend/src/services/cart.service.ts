import api from './api'
import type { ApiResponse, Cart } from '@/types'

export const cartService = {
  getCart: () => api.get<ApiResponse<Cart>>('/cart'),
  addItem: (data: { productId: string; variantId?: string; quantity: number }) =>
    api.post<ApiResponse<Cart>>('/cart/items', data),
  updateItem: (itemId: string, data: { quantity: number }) =>
    api.put<ApiResponse<Cart>>(`/cart/items/${itemId}`, data),
  removeItem: (itemId: string) =>
    api.delete<ApiResponse<Cart>>(`/cart/items/${itemId}`),
  clearCart: () => api.delete<ApiResponse>('/cart'),
}
