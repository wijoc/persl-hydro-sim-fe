import type {
  Coordinate,
  BasinStatus,
  BasinOverview,
  SoilType,
  LandUsage,
  BasinParameters,
  SoilTypeOption,
  LandUsageOption,
} from '@/modules/basin/types/basin'
import type { SuccessResponse, MetaResponse } from '@/core/types/api_common'
import { BASIN_ENDPOINTS, LAND_USAGE_ENDPOINTS, SOIL_TYPE_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'
import { mapToBasinOverview } from '@/modules/basin/types/mapper'

export interface BasinRequest {
  name: string
  description: string
  country: string
  region: string
  river: string
  centerLatitude: number | ''
  centerLongitude: number | ''
  areaM2: number | ''
  avgElevation: number | ''
  slopePercent: number | ''
  polygons: Coordinate[]
  baseParameters: BasinParameters
  soilTypes: SoilType[]
  landUsages: LandUsage[]
  status: BasinStatus
}

export interface BasinOverviewRequest {
  page: number
  limit: number
  search?: string
  region?: string
  status?: BasinStatus
}

export interface BasinOverviewResponse {
  uid: string
  name: string
  area: number
  country: string
  region: string
  projectCount: number
  status: string
  lastUpdatedAt: string
}

export interface BasinDetailResponse {
  uid: string
  name: string
  description: string
  country: string
  region: string
  status: BasinStatus
  riverName: string
  riverLength: number
  area: number
  avgElevation: number
  slopePercentage: number
  createdAt: string
  lastUpdatedAt: string | null
  centerCoordinate: {
    centerLatitude: number
    centerLongitude: number
  }
  parameters: BasinParameters
  landUsages: [LandUsage]
  soilTypes: [SoilType]
  polygons: [Coordinate]
}

export interface BasinCreateRequest {
  name: string
  description: string
  country: string
  region: string
  riverName: string
  riverLength: string
  centerLatitude: string
  centerLongitude: string
  area: number
  avgElevation: number
  slopePercentage: number
  polygons: [Coordinate]
  soilTypes: [SoilType]
  landUsages: [LandUsage]
  baseParameters: BasinParameters
  status?: BasinStatus
}

export interface BasinCreateResponse {
  uid: string
  name: string
}

/** API Fetch */
export const fetchBasins = async (
  request: BasinOverviewRequest = {
    page: 1,
    limit: 10,
  },
): Promise<[BasinOverview[], MetaResponse | undefined]> => {
  const response = await apiConfig.get<SuccessResponse<BasinOverviewResponse[]>>(
    BASIN_ENDPOINTS.LIST,
    {
      params: {
        page: request.page,
        limit: request.limit,
        search: request.search,
        region: request.region,
        status: request.status,
      },
    },
  )

  const responseData = response.data?.data || (Array.isArray(response.data) ? response.data : [])
  const meta = response.data?.meta || undefined

  return [mapToBasinOverview(responseData), meta]
}

export const fetchBasin = async (id: string): Promise<BasinDetailResponse> => {
  const response = await apiConfig.get<SuccessResponse<BasinDetailResponse>>(
    BASIN_ENDPOINTS.DETAIL(id),
  )

  console.log(response.data.data)

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const createBasin = async (request: BasinCreateRequest): Promise<BasinCreateResponse> => {
  const response = await apiConfig.post<SuccessResponse<BasinCreateResponse>>(
    BASIN_ENDPOINTS.CREATE,
    request,
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const updateBasin = async (
  id: string,
  request: BasinCreateRequest,
): Promise<BasinCreateResponse> => {
  const response = await apiConfig.put<SuccessResponse<BasinCreateResponse>>(
    BASIN_ENDPOINTS.UPDATE(id),
    request,
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const deleteBasin = async (id: string): Promise<void> => {
  await apiConfig.delete(BASIN_ENDPOINTS.DELETE(id))
}


export const fetchSoilTypeOptions = async (): Promise<SoilTypeOption[]> => {
  const response = await apiConfig.get<SuccessResponse<SoilTypeOption[]>>(SOIL_TYPE_ENDPOINTS.LIST)
  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const fetchLandUsageOptions = async (): Promise<LandUsageOption[]> => {
  const response = await apiConfig.get<SuccessResponse<LandUsageOption[]>>(
    LAND_USAGE_ENDPOINTS.LIST,
  )
  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}
