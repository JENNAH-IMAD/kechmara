import api from './api'
import type { ApiResponse, AuthResponse, User } from '@/types'

interface LoginDto     { email: string; password: string }
interface RegisterDto  { firstName: string; lastName: string; email: string; password: string; phoneNumber?: string }
interface RefreshDto   { refreshToken: string }

export const authService = {
  login: (dto: LoginDto) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', dto),

  register: (dto: RegisterDto) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', dto),

  logout: () =>
    api.post<ApiResponse<void>>('/auth/logout'),

  me: () =>
    api.get<ApiResponse<User>>('/auth/me'),

  refresh: (dto: RefreshDto) =>
    api.post<ApiResponse<AuthResponse>>('/auth/refresh', dto),

  forgotPassword: (email: string) =>
    api.post<ApiResponse<void>>('/auth/forgot-password', { email }),
}
