import type { SuccessResponse } from '@/core/types/api_common'
import { SETTING_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

/** One cell of the soil type x land usage matrix, as returned by the API */
export interface InfiltrationCoefficientMatrixResponse {
  soilTypeUid: string
  soilTypeName: string
  landUsageUid: string
  landUsageName: string
  infiltrationCoefficient: string // decimal sent as text, e.g. "0.4500"
}

/** One cell of the matrix, as sent to the API */
export interface InfiltrationCoefficientMatrixForm {
  soilTypeUid: string
  landUsageUid: string
  infiltrationCoefficient: number // between 0 and 1
}

/** requestBody for update */
export interface InfiltrationCoefficientMatrixFormRequest {
  coefficients: InfiltrationCoefficientMatrixForm[]
}

/** Fetch the whole infiltration coefficient matrix (no paging) */
export const fetchInfiltrationCoefficientMatrix = async (): Promise<
  InfiltrationCoefficientMatrixResponse[]
> => {
  const response = await apiConfig.get<SuccessResponse<InfiltrationCoefficientMatrixResponse[]>>(
    SETTING_ENDPOINTS.INFILTRATION_COEFFICIENT_MATRIX_LIST,
  )

  return response.data.data || []
}

/**
 * Save the whole infiltration coefficient matrix.
 * This replaces everything : a pair that is not in the request is deleted.
 * The backend needs at least 1 row, and every soil type + land usage pair only once.
 */
export const fetchUpdateInfiltrationCoefficientMatrix = async (
  request: InfiltrationCoefficientMatrixFormRequest,
): Promise<InfiltrationCoefficientMatrixResponse[]> => {
  const response = await apiConfig.put<SuccessResponse<InfiltrationCoefficientMatrixResponse[]>>(
    SETTING_ENDPOINTS.INFILTRATION_COEFFICIENT_MATRIX_UPDATE,
    request,
  )

  return response.data.data || []
}
