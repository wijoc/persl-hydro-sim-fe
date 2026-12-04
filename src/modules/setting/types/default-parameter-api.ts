import type { SuccessResponse } from '@/core/types/api_common'
import { SETTING_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

/** Setting groups known by the backend */
export type DefaultParameterGroup = 'evapotranspiration'

/** One default parameter (setting), as returned by the API */
export interface DefaultParameterResponse {
  uid: string
  group: DefaultParameterGroup
  key: string // same name as the basin parameter column, e.g. "albedo"
  value: string | null // decimal sent as text, e.g. "0.230000", null = use defaultValue
  defaultValue: string // hardcoded FAO value used when value is empty
  description: string
}

/** One default parameter, as sent to the API */
export interface DefaultParameterPayload {
  key: string
  value: string | null // null = clear it, the backend then uses defaultValue
}

/** requestBody for update */
export interface DefaultParameterUpdateRequest {
  group?: DefaultParameterGroup // when set, every key must belong to this group
  settings: DefaultParameterPayload[]
}

/** Fetch every default parameter of one group (no paging needed, there are only a few) */
export const fetchDefaultParameters = async (
  group: DefaultParameterGroup,
): Promise<DefaultParameterResponse[]> => {
  const params = {
    group: group,
    limit: 100, // the backend maximum, so we get everything in 1 page
  }

  const response = await apiConfig.get<SuccessResponse<DefaultParameterResponse[]>>(
    SETTING_ENDPOINTS.DEFAULT_PARAMETERS_LIST,
    {
      params: params,
    },
  )

  return response.data.data || []
}

/**
 * Save several default parameters at once.
 * All or nothing : when 1 value is invalid, nothing is saved (422).
 */
export const fetchUpdateDefaultParameters = async (
  request: DefaultParameterUpdateRequest,
): Promise<DefaultParameterResponse[]> => {
  const response = await apiConfig.put<SuccessResponse<DefaultParameterResponse[]>>(
    SETTING_ENDPOINTS.DEFAULT_PARAMETERS_UPDATE,
    request,
  )

  return response.data.data || []
}
