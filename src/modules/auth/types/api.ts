import type { SuccessResponse } from '@/core/types/api_common'
import { api as apiConfig } from '@/api/config'
import { AUTH_ENDPOINTS } from '@/api/endpoints'

import type { AuthSession, LoginFormData, TokenResponse } from '@/modules/auth/types/auth'

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}

export const fetchLogin = async (request: LoginFormData): Promise<TokenResponse> => {
  const response = await apiConfig.post<SuccessResponse<TokenResponse>>(
    AUTH_ENDPOINTS.LOGIN,
    request,
  )
  return response.data.data
}

export const fetchLogout = async (refreshToken: string): Promise<void> => {
  await apiConfig.post(AUTH_ENDPOINTS.LOGOUT, { refreshToken: refreshToken })
}

export const fetchSession = async (): Promise<AuthSession> => {
  const response = await apiConfig.get<SuccessResponse<AuthSession>>(AUTH_ENDPOINTS.ME)
  return response.data.data
}

/** organizationUid null = all organizations (superadmin only) */
export const fetchSwitchOrganization = async (
  organizationUid: string | null,
): Promise<TokenResponse> => {
  const response = await apiConfig.post<SuccessResponse<TokenResponse>>(
    AUTH_ENDPOINTS.SWITCH_ORGANIZATION,
    { organizationUid: organizationUid },
  )
  return response.data.data
}

/** Other devices are logged out, this session stays logged in */
export const fetchChangePassword = async (request: ChangePasswordRequest): Promise<AuthSession> => {
  const response = await apiConfig.patch<SuccessResponse<AuthSession>>(AUTH_ENDPOINTS.ME, request)
  return response.data.data
}

export const fetchForgotPassword = async (email: string): Promise<void> => {
  await apiConfig.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, { email: email })
}

export const fetchResetPassword = async (request: ResetPasswordRequest): Promise<void> => {
  await apiConfig.post(AUTH_ENDPOINTS.RESET_PASSWORD, request)
}
