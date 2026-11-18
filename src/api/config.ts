import axios, { isAxiosError } from 'axios'
import type { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { AUTH_ENDPOINTS } from '@/api/endpoints'
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/api/tokenStorage'

/** `code` of a 401 response (backend TokenError) */
const TOKEN_EXPIRED = 4013
const ORGANIZATION_ACCESS_REVOKED = 4019

/** How many times the refresh endpoint is tried before giving up */
const MAX_REFRESH_ATTEMPTS = 3

/** Wait between refresh attempts */
const REFRESH_RETRY_DELAY_MS = 500

/** Create a configured axios instance */
export const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/** Called when the session cannot be refreshed and the user must log in again */
let sessionExpiredHandler: (() => void) | null = null

export const setSessionExpiredHandler = (handler: () => void) => {
  sessionExpiredHandler = handler
}

/** Shared by requests that fail at the same moment, so the refresh token is used only once */
let refreshPromise: Promise<boolean> | null = null

const wait = (milliseconds: number) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

/**
 * Trades the refresh token for a new token pair. Returns false when the user must log in again.
 * Network errors, timeouts and 5xx are tried again, up to MAX_REFRESH_ATTEMPTS times.
 * 4xx (example : 401 refresh token expired or already used) stops at once: the same token
 * can never succeed, and reusing it after the backend's 10s grace ends the whole session.
 */
const refreshTokens = async (): Promise<boolean> => {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    return false
  }

  for (let attempt = 1; attempt <= MAX_REFRESH_ATTEMPTS; attempt++) {
    try {
      // Plain axios, not `api`: a failing refresh must not trigger this interceptor again
      const response = await axios.post(
        AUTH_ENDPOINTS.REFRESH,
        { refreshToken: refreshToken },
        { baseURL: api.defaults.baseURL },
      )

      const tokens = response.data.data
      saveTokens(tokens.accessToken, tokens.refreshToken)

      return true
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      const isClientError = status !== undefined && status >= 400 && status < 500

      if (isClientError) {
        return false
      }

      console.error(`Refresh token attempt ${attempt} of ${MAX_REFRESH_ATTEMPTS} failed:`, error)
      if (attempt < MAX_REFRESH_ATTEMPTS) {
        await wait(REFRESH_RETRY_DELAY_MS)
      }
    }
  }

  return false
}

/** Request interceptor :
 * - Add Authorization Header for bearer tokens */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  /** True once the request was retried after a refresh */
  isRetry?: boolean
}

/** Response interceptor : refresh an expired token and retry once */
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  async (error: AxiosError<{ code?: number | null }>) => {
    const request = error.config as RetryableRequestConfig | undefined
    const status = error.response?.status
    const code = error.response?.data?.code

    // A 401 without a code is not a token problem (example : wrong password on login)
    if (status !== 401 || !code || !request) {
      return Promise.reject(error)
    }

    const canRefresh = code === TOKEN_EXPIRED || code === ORGANIZATION_ACCESS_REVOKED
    if (canRefresh && !request.isRetry) {
      if (!refreshPromise) {
        refreshPromise = refreshTokens().finally(() => {
          refreshPromise = null
        })
      }

      const isRefreshed = await refreshPromise
      if (isRefreshed) {
        request.isRetry = true
        return api(request)
      }
    }

    clearTokens()
    if (sessionExpiredHandler) {
      sessionExpiredHandler()
    }
    return Promise.reject(error)
  },
)

/**
 * Full URL of a file the backend serves from its host root (not under the API base path),
 * example : "/storage/pictures/<id>.webp" -> "http://localhost:8080/storage/pictures/<id>.webp"
 */
export const getApiAssetUrl = (path: string): string => {
  const apiBaseUrl = new URL(api.defaults.baseURL || '/', window.location.origin)
  return new URL(path, apiBaseUrl.origin).toString()
}

export default api
