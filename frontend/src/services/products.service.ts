import { api } from './api'
import type { CreateProductRequest, UpdateProductRequest } from '@/types'

export const productsService = {
  getAll:     (params?: Record<string, any>) => api.get('/products', { params }),
  getById:    (id: string) => api.get(`/products/${id}`),
  getFeatured:() => api.get('/products/featured'),
  getBrands:  () => api.get('/products/brands'),

  // Admin
  create:     (data: CreateProductRequest) => api.post('/products', data),
  update:     (id: string, data: UpdateProductRequest) => api.put(`/products/${id}`, data),
  delete:     (id: string) => api.delete(`/products/${id}`),

  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/products/upload-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  deleteImage: (fileName: string) => api.delete(`/products/upload-image/${fileName}`),

  addVariants:    (id: string, variants: any[]) => api.post(`/products/${id}/variants`, variants),
  updateVariant:  (productId: string, variantId: string, data: any) => api.put(`/products/${productId}/variants/${variantId}`, data),
  deleteVariant:  (productId: string, variantId: string) => api.delete(`/products/${productId}/variants/${variantId}`),
}
