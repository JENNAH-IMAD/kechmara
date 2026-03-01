import api from './api'
import type { ApiResponse, Category } from '@/types'

export const categoriesService = {
  getAll: () =>
    api.get<ApiResponse<Category[]>>('/categories'),

  getById: (id: string) =>
    api.get<ApiResponse<Category>>(`/categories/${id}`),
}
