import type { MetaResponse, SuccessResponse } from '@/core/types/api_common'
import { USER_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

import type { RoleSummary } from '@/modules/auth/types/auth'

export interface User {
  uid: string
  username: string
  email: string
  fullName: string | null
  pictureUrl: string | null
  isSuperadmin: boolean
  role: RoleSummary | null
  createdAt: string
}

export interface UserOverviewRequest {
  page?: number
  limit?: number
  search?: string

  /** Superadmin only :
   * members of this organization instead of the active one
   * every account, whatever the organization */
  organizationUid?: string
  allAccounts?: boolean
}

export interface UserCreateRequest {
  username: string
  email: string
  password: string
  fullName: string | null
  roleUid: string

  /** Sebnd Email to new user */
  sendEmail: boolean
}

export interface UserProfileUpdateRequest {
  username?: string
  email?: string
  password?: string
  fullName: string | null
  isSuperadmin?: boolean
}

/**
 * Query params of the organization-scoped requests.
 * organizationUid empty = the active organization, another one is allowed for a superadmin only
 */
const scopeParams = (organizationUid?: string) => {
  return { organizationUid: organizationUid || undefined }
}

/** Fetch one page of users, for the table */
export const fetchUsers = async (
  request: UserOverviewRequest = { page: 1, limit: 10 },
): Promise<[User[], MetaResponse | undefined]> => {
  const params = {
    page: request.page,
    limit: request.limit,
    search: request.search || undefined, // don't send an empty search
    organizationUid: request.organizationUid || undefined,
    allAccounts: request.allAccounts || undefined,
  }

  const response = await apiConfig.get<SuccessResponse<User[]>>(USER_ENDPOINTS.LIST, {
    params: params,
  })

  return [response.data.data || [], response.data.meta]
}

export const fetchCreateUser = async (
  request: UserCreateRequest,
  organizationUid?: string,
): Promise<User> => {
  const response = await apiConfig.post<SuccessResponse<User>>(USER_ENDPOINTS.CREATE, request, {
    params: scopeParams(organizationUid),
  })
  return response.data.data
}

export const fetchChangeUserRole = async (
  id: string,
  roleUid: string,
  organizationUid?: string,
): Promise<User> => {
  const response = await apiConfig.patch<SuccessResponse<User>>(
    USER_ENDPOINTS.CHANGE_ROLE(id),
    { roleUid: roleUid },
    { params: scopeParams(organizationUid) },
  )
  return response.data.data
}

export const fetchRemoveUserFromOrganization = async (
  id: string,
  organizationUid?: string,
): Promise<void> => {
  await apiConfig.delete(USER_ENDPOINTS.REMOVE_MEMBERSHIP(id), {
    params: scopeParams(organizationUid),
  })
}

export const fetchAssignUserOrganization = async (
  id: string,
  organizationUid: string,
  roleUid: string,
): Promise<User> => {
  const response = await apiConfig.post<SuccessResponse<User>>(
    USER_ENDPOINTS.ASSIGN_ORGANIZATION(id),
    { organizationUid: organizationUid, roleUid: roleUid },
  )
  return response.data.data
}

export const fetchUpdateUserProfile = async (
  id: string,
  request: UserProfileUpdateRequest,
): Promise<User> => {
  const response = await apiConfig.patch<SuccessResponse<User>>(
    USER_ENDPOINTS.UPDATE_PROFILE(id),
    request,
  )
  return response.data.data
}

export const fetchDeleteUserAccount = async (id: string): Promise<void> => {
  await apiConfig.delete(USER_ENDPOINTS.DELETE_ACCOUNT(id))
}
