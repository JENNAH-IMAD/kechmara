/**
 * Axios instance pre-configured for the Kechmara backend.
 *
 * **Request interceptor** — attaches the stored JWT as a `Bearer` token on every request.
 *
 * **Response interceptor** — handles `401 Unauthorized` automatically:
 * 1. If a refresh token exists, calls `POST /auth/refresh` to obtain a new access token.
 * 2. All concurrent requests that arrived while a refresh was in-flight are queued
 *    (`failedQueue`) and replayed with the new token once it arrives.
 * 3. If there is no refresh token, or the refresh itself fails, tokens are cleared from
 *    localStorage and the user is redirected to `/auth`.
 */
import axios from 'axios'
import { API_BASE_URL, TOKEN_KEY, REFRESH_TOKEN_KEY } from '@/constants'
import { localGet, localRemove, localSet } from '@/utils'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

// Attach JWT to every request
api.interceptors.request.use(
  (config) => {
    const token = localGet<string | null>(TOKEN_KEY, null)
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error),
)

// Auto refresh token on 401
let isRefreshing = false
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = []

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)))
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localGet<string | null>(REFRESH_TOKEN_KEY, null)
      if (!refreshToken) {
        processQueue(error, null)
        isRefreshing = false
        localRemove(TOKEN_KEY)
        localRemove(REFRESH_TOKEN_KEY)
        window.location.href = '/auth'
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
        const newToken = data.data?.accessToken ?? data.accessToken
        localSet(TOKEN_KEY, newToken)
        processQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (err) {
        processQueue(err, null)
        localRemove(TOKEN_KEY)
        localRemove(REFRESH_TOKEN_KEY)
        window.location.href = '/auth'
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default api

export { api }
