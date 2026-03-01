import { api } from './api'
import type { CreateOrderRequest, CreateGuestOrderRequest, UpdateOrderStatusRequest } from '@/types'

export const ordersService = {
  // Customer
  getMyOrders:  (page = 1, pageSize = 10) => api.get(`/orders?page=${page}&pageSize=${pageSize}`),
  getAll:       (page = 1, pageSize = 10) => api.get(`/orders?page=${page}&pageSize=${pageSize}`),  // alias
  getById:      (id: string) => api.get(`/orders/${id}`),
  create:       (data: CreateOrderRequest) => api.post('/orders', data),
  cancel:       (id: string) => api.post(`/orders/${id}/cancel`),

  // Guest (no auth)
  createGuest:  (data: CreateGuestOrderRequest) => api.post('/orders/guest', data),
  getGuestOrder:(id: string, email: string) => api.get(`/orders/guest/${id}?email=${encodeURIComponent(email)}`),

  // Admin
  getAllOrders:  (page = 1, pageSize = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
    if (status) params.set('status', status)
    return api.get(`/admin/orders?${params}`)
  },
  updateStatus: (id: string, data: UpdateOrderStatusRequest) => api.patch(`/admin/orders/${id}/status`, data),
}
