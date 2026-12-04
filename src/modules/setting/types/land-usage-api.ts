import type { MetaResponse, SuccessResponse, SelectOption } from '@/core/types/api_common'
import { SETTING_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

/** One land usage row, as returned by the API */
export interface LandUsage {
  uid: string
  name: string
  createdAt: string
}

/** Filters we can send when fetching land usages */
export interface LandUsageOverviewRequest {
  page?: number
  limit?: number
  order?: 'asc' | 'desc'
  orderBy?: 'created_at' | 'name'
  search?: string
}

/** requestBody for create or update a land usage */
export interface LandUsageFormRequest {
  name: string
}

/** Fetch one page of land usages, for the table */
export const fetchLandUsages = async (
  request: LandUsageOverviewRequest = { page: 1, limit: 10 },
): Promise<[LandUsage[], MetaResponse | undefined]> => {
  const params = {
    view: 'overview',
    page: request.page,
    limit: request.limit,
    order: request.order,
    orderBy: request.orderBy,
    search: request.search || undefined, // don't send an empty search
  }

  const response = await apiConfig.get<SuccessResponse<LandUsage[]>>(
    SETTING_ENDPOINTS.LAND_USAGE_LIST,
    {
      params: params,
    },
  )

  const landUsages = response.data.data || []
  const meta = response.data.meta

  return [landUsages, meta]
}

/** Fetch all land usages as dropdown options ({ value, label }) */
export const fetchLandUsageOptions = async (): Promise<SelectOption[]> => {
  const params = {
    view: 'option', // the option view always returns every row, no paging
  }

  const response = await apiConfig.get<SuccessResponse<LandUsage[]>>(
    SETTING_ENDPOINTS.LAND_USAGE_LIST,
    {
      params: params,
    },
  )

  const landUsages = response.data.data || []

  const options: SelectOption[] = []
  for (const landUsage of landUsages) {
    options.push({ value: landUsage.uid, label: landUsage.name })
  }

  return options
}

/** Create a new land usage */
export const fetchCreateLandUsage = async (request: LandUsageFormRequest): Promise<LandUsage> => {
  const response = await apiConfig.post<SuccessResponse<LandUsage>>(
    SETTING_ENDPOINTS.LAND_USAGE_CREATE,
    request,
  )

  return response.data.data
}

/** Update the name of an existing land usage */
export const fetchUpdateLandUsage = async (
  id: string,
  request: LandUsageFormRequest,
): Promise<LandUsage> => {
  const response = await apiConfig.put<SuccessResponse<LandUsage>>(
    SETTING_ENDPOINTS.LAND_USAGE_UPDATE(id),
    request,
  )

  return response.data.data
}

/** Delete a land usage (fails with 409 while a basin still uses it) */
export const fetchDeleteLandUsage = async (id: string): Promise<void> => {
  await apiConfig.delete(SETTING_ENDPOINTS.LAND_USAGE_DELETE(id))
}
