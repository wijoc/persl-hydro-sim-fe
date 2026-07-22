import type {
  Coordinate,
  BasinStatus,
  BasinOverview,
  SoilType,
  LandUsage,
  BasinBaseParameters,
} from '@/modules/basin/types/basin'
import type { SuccessResponse, MetaResponse } from '@/core/types/api_common'
import { BASIN_ENDPOINTS } from '@/api/endpoints'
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
  baseParameters: BasinBaseParameters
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
  parameters: BasinBaseParameters
  landUsages: [LandUsage]
  soilTypes: [SoilType]
  polygons: [Coordinate]
}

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

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}
