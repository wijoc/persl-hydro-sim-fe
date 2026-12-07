import axios, { isAxiosError } from 'axios'
import type { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { AUTH_ENDPOINTS } from '@/api/endpoints'
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/api/tokenStorage'
import type { TokenResponse } from '@/modules/auth/types/auth'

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

/**
 * Handler where user is non-superadmin
 * and got response 4019 (organization access revoked)
 *
 * this for case where user is moved to another organization
 */
let organizationRevokedHandler: ((tokens: TokenResponse) => void) | null = null

export const setOrganizationRevokedHandler = (handler: (tokens: TokenResponse) => void) => {
  organizationRevokedHandler = handler
}

/**
 * Resolves : the new tokens, or null when the user must log in again
 */
let refreshPromise: Promise<TokenResponse | null> | null = null

const wait = (milliseconds: number) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

/**
 * Trades the refresh token for a new token pair. Returns false when the user must log in again.
 * Network errors, timeouts and 5xx are tried again, up to MAX_REFRESH_ATTEMPTS times.
 * 4xx (example : 401 refresh token expired or already used) stops at once: the same token
 * can never succeed, and reusing it after the backend's 10s grace ends the whole session.
 */
const refreshTokens = async (): Promise<TokenResponse | null> => {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    return null
  }

  for (let attempt = 1; attempt <= MAX_REFRESH_ATTEMPTS; attempt++) {
    try {
      // Plain axios, not `api`: a failing refresh must not trigger this interceptor again
      const response = await axios.post(
        AUTH_ENDPOINTS.REFRESH,
        { refreshToken: refreshToken },
        { baseURL: api.defaults.baseURL },
      )

      const tokens: TokenResponse = response.data.data
      saveTokens(tokens.accessToken, tokens.refreshToken)

      return tokens
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      const isClientError = status !== undefined && status >= 400 && status < 500

      if (isClientError) {
        return null
      }

      console.error(`Refresh token attempt ${attempt} of ${MAX_REFRESH_ATTEMPTS} failed:`, error)
      if (attempt < MAX_REFRESH_ATTEMPTS) {
        await wait(REFRESH_RETRY_DELAY_MS)
      }
    }
  }

  return null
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

/**
 * Response interceptor : on 401 with code 4013 (token expired) or 4019 (organization access revoked)
 * refresh the tokens and send the request again once.
 * Exception : 4019 for a non-superadmin is not sent again, the backend moved the session
 * to another organization, so the user picks an organization first.
 */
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

      const tokens = await refreshPromise
      if (tokens) {
        const mustSelectOrganization =
          code === ORGANIZATION_ACCESS_REVOKED && !tokens.user.isSuperadmin

        if (mustSelectOrganization) {
          if (organizationRevokedHandler) {
            organizationRevokedHandler(tokens)
          }
          return Promise.reject(error)
        }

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
