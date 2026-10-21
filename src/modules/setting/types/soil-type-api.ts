import type { MetaResponse, SuccessResponse, SelectOption } from '@/core/types/api_common'
import { SETTING_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

/** One soil type row, as returned by the API */
export interface SoilType {
  uid: string
  name: string
  createdAt: string
}

/** Filters param for fetching soil types */
export interface SoilTypeOverviewRequest {
  page?: number
  limit?: number
  order?: 'asc' | 'desc'
  orderBy?: 'created_at' | 'name'
  search?: string
}

/** requestBody for create or update soil type */
export interface SoilTypeFormRequest {
  name: string
}

/** Fetch one page of soil types, for the table */
export const fetchSoilTypes = async (
  request: SoilTypeOverviewRequest = { page: 1, limit: 10 },
): Promise<[SoilType[], MetaResponse | undefined]> => {
  const params = {
    view: 'overview',
    page: request.page,
    limit: request.limit,
    order: request.order,
    orderBy: request.orderBy,
    search: request.search || undefined, // don't send an empty search
  }

  const response = await apiConfig.get<SuccessResponse<SoilType[]>>(
    SETTING_ENDPOINTS.SOIL_TYPE_LIST,
    {
      params: params,
    },
  )

  const soilTypes = response.data.data || []
  const meta = response.data.meta

  return [soilTypes, meta]
}

/** Fetch all soil types as dropdown options ({ value, label }) */
export const fetchSoilTypeOptions = async (): Promise<SelectOption[]> => {
  const params = {
    view: 'option', // the option view always returns every row, no paging
  }

  const response = await apiConfig.get<SuccessResponse<SoilType[]>>(
    SETTING_ENDPOINTS.SOIL_TYPE_LIST,
    {
      params: params,
    },
  )

  const soilTypes = response.data.data || []

  const options: SelectOption[] = []
  for (const soilType of soilTypes) {
    options.push({ value: soilType.uid, label: soilType.name })
  }

  return options
}

/** Create a new soil type */
export const fetchCreateSoilType = async (request: SoilTypeFormRequest): Promise<SoilType> => {
  const response = await apiConfig.post<SuccessResponse<SoilType>>(
    SETTING_ENDPOINTS.SOIL_TYPE_CREATE,
    request,
  )

  return response.data.data
}

/** Update the name of an existing soil type */
export const fetchUpdateSoilType = async (
  id: string,
  request: SoilTypeFormRequest,
): Promise<SoilType> => {
  const response = await apiConfig.put<SuccessResponse<SoilType>>(
    SETTING_ENDPOINTS.SOIL_TYPE_UPDATE(id),
    request,
  )

  return response.data.data
}

/** Delete a soil type (fails with 409 while a basin still uses it) */
export const fetchDeleteSoilType = async (id: string): Promise<void> => {
  await apiConfig.delete(SETTING_ENDPOINTS.SOIL_TYPE_DELETE(id))
}
