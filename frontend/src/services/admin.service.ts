import { api } from './api'
import type { CreateAdminUserRequest, UpdateUserRequest, CreateCouponRequest } from '@/types'

export const adminService = {
  // ── Dashboard ──────────────────────────────────────────────────────────────
  getDashboard:    () => api.get('/admin/dashboard'),
  getLowStock:     (threshold = 10) => api.get(`/admin/inventory/low-stock?threshold=${threshold}`),
  getTopProducts:  (count = 10) => api.get(`/admin/analytics/top-products?count=${count}`),

  // ── Products (admin view - includes inactive) ──────────────────────────────
  getProducts: (params: Record<string, any>) => api.get('/admin/products', { params }),

  // ── Users ──────────────────────────────────────────────────────────────────
  getUsers: (page = 1, pageSize = 20, role?: string, search?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
    if (role)   params.set('role',   role)
    if (search) params.set('search', search)
    return api.get(`/admin/users?${params}`)
  },
  getUserById: (id: string) => api.get(`/admin/users/${id}`),
  createUser:  (data: CreateAdminUserRequest) => api.post('/admin/users', data),
  updateUser:  (id: string, data: UpdateUserRequest) => api.put(`/admin/users/${id}`, data),
  deleteUser:  (id: string) => api.delete(`/admin/users/${id}`),

  // ── Coupons ────────────────────────────────────────────────────────────────
  getCoupons:   () => api.get('/admin/coupons'),
  createCoupon: (data: CreateCouponRequest) => api.post('/admin/coupons', data),
  toggleCoupon: (id: string) => api.post(`/admin/coupons/${id}/toggle`),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`),

  // ── Categories (admin routes) ─────────────────────────────────────────────
  getCategories:  () => api.get('/admin/categories'),
  createCategory: (data: { name: string; description?: string; imageUrl?: string }) =>
    api.post('/admin/categories', data),
  updateCategory: (id: string, data: { name: string; description?: string; imageUrl?: string }) =>
    api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),

  // ── Stock ──────────────────────────────────────────────────────────────────
  updateStock: (productId: string, quantity: number) =>
    api.patch(`/admin/inventory/stock/${productId}`, { quantity }),

  // ── Orders ─────────────────────────────────────────────────────────────────
  getAllOrders: (page = 1, pageSize = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
    if (status) params.set('status', status)
    return api.get(`/admin/orders?${params}`)
  },
  updateOrderStatus: (id: string, status: string, paymentStatus?: string, trackingNumber?: string) =>
    api.patch(`/admin/orders/${id}/status`, { status, paymentStatus, trackingNumber }),
}
