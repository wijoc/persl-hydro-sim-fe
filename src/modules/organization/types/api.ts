import type { MetaResponse, SelectOption, SuccessResponse } from '@/core/types/api_common'
import { ORGANIZATION_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

export interface Organization {
  uid: string
  name: string
}

export interface OrganizationOverviewRequest {
  page?: number
  limit?: number
  search?: string
}

export interface OrganizationFormRequest {
  name: string
}

export const fetchOrganizations = async (
  request: OrganizationOverviewRequest = { page: 1, limit: 10 },
): Promise<[Organization[], MetaResponse | undefined]> => {
  const params = {
    page: request.page,
    limit: request.limit,
    search: request.search || undefined, // don't send an empty search
  }

  const response = await apiConfig.get<SuccessResponse<Organization[]>>(
    ORGANIZATION_ENDPOINTS.LIST,
    { params: params },
  )

  return [response.data.data || [], response.data.meta]
}

/** Fetch every organization as dropdown options ({ value, label }) */
export const fetchOrganizationOptions = async (): Promise<SelectOption[]> => {
  const params = {
    view: 'option', // the option view always returns every row, no paging
  }

  const response = await apiConfig.get<SuccessResponse<Organization[]>>(
    ORGANIZATION_ENDPOINTS.LIST,
    { params: params },
  )

  const options: SelectOption[] = []
  for (const organization of response.data.data || []) {
    options.push({ value: organization.uid, label: organization.name })
  }
  return options
}

export const fetchOrganization = async (id: string): Promise<Organization> => {
  const response = await apiConfig.get<SuccessResponse<Organization>>(
    ORGANIZATION_ENDPOINTS.DETAIL(id),
  )
  return response.data.data
}

/** Also creates the organization's default "admin" and "user" roles */
export const fetchCreateOrganization = async (
  request: OrganizationFormRequest,
): Promise<Organization> => {
  const response = await apiConfig.post<SuccessResponse<Organization>>(
    ORGANIZATION_ENDPOINTS.CREATE,
    request,
  )
  return response.data.data
}

export const fetchUpdateOrganization = async (
  id: string,
  request: OrganizationFormRequest,
): Promise<Organization> => {
  const response = await apiConfig.put<SuccessResponse<Organization>>(
    ORGANIZATION_ENDPOINTS.UPDATE(id),
    request,
  )
  return response.data.data
}

export const fetchDeleteOrganization = async (id: string): Promise<void> => {
  await apiConfig.delete(ORGANIZATION_ENDPOINTS.DELETE(id))
}
