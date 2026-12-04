import type { SuccessResponse } from '@/core/types/api_common'
import { ROLE_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

export interface PermissionItem {
  uid: string
  name: string
  description: string | null

  /** Only a superadmin may add this permission to a role */
  onlySuperadminGrant: boolean
}

export interface Role {
  uid: string
  name: string
  description: string | null

  /** Default role of every organization ("admin", "user"), it can't be renamed */
  isSystem: boolean

  permissions: PermissionItem[]
  memberCount: number
}

export interface RoleFormRequest {
  name: string
  description: string | null
  permissionUids: string[]
}

/**
 * Query params of every role request.
 * organizationUid empty = the active organization, another one is allowed for a superadmin only
 */
const scopeParams = (organizationUid?: string) => {
  return { organizationUid: organizationUid || undefined }
}

/** Every permission a role can hold */
export const fetchPermissions = async (): Promise<PermissionItem[]> => {
  const response = await apiConfig.get<SuccessResponse<PermissionItem[]>>(
    ROLE_ENDPOINTS.PERMISSION_LIST,
  )
  return response.data.data || []
}

/** Every role of the organization (no paging) */
export const fetchRoles = async (organizationUid?: string): Promise<Role[]> => {
  const response = await apiConfig.get<SuccessResponse<Role[]>>(ROLE_ENDPOINTS.LIST, {
    params: scopeParams(organizationUid),
  })
  return response.data.data || []
}

export const fetchCreateRole = async (
  request: RoleFormRequest,
  organizationUid?: string,
): Promise<Role> => {
  const response = await apiConfig.post<SuccessResponse<Role>>(ROLE_ENDPOINTS.CREATE, request, {
    params: scopeParams(organizationUid),
  })
  return response.data.data
}

/** Replaces the name, description and the whole permission list */
export const fetchUpdateRole = async (
  id: string,
  request: RoleFormRequest,
  organizationUid?: string,
): Promise<Role> => {
  const response = await apiConfig.put<SuccessResponse<Role>>(ROLE_ENDPOINTS.UPDATE(id), request, {
    params: scopeParams(organizationUid),
  })
  return response.data.data
}

/** Fails with 409 while members still have the role */
export const fetchDeleteRole = async (id: string, organizationUid?: string): Promise<void> => {
  await apiConfig.delete(ROLE_ENDPOINTS.DELETE(id), {
    params: scopeParams(organizationUid),
  })
}
