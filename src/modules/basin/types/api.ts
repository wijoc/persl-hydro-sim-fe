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
  page?: number
  limit?: number
  search?: string
  region?: string
  status?: BasinStatus
  view?: string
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
  landUsages: LandUsage[]
  soilTypes: SoilType[]
  polygons: Coordinate[]
}

/** Request items reference the option by uid; responses return the name to display */
export interface BasinSoilTypeRequest {
  uid: string
  percentage: number
}

export interface BasinLandUsageRequest {
  uid: string
  percentage: number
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
  polygons: Coordinate[]
  soilTypes: BasinSoilTypeRequest[]
  landUsages: BasinLandUsageRequest[]
  baseParameters: BasinParameters
  status?: BasinStatus
}

export interface BasinCreateResponse {
  uid: string
  name: string
}

export interface BasinSummaryResponse {
  totalBasin: number
  totalActive: number
  totalInactive: number
  totalBasinWithProject: number
}

/** API Fetch */
export const fetchBasins = async (
  request: BasinOverviewRequest = {
    page: 1,
    limit: 10,
  },
): Promise<[any[], MetaResponse | undefined]> => {
  const rawParams: Record<string, any> = {
    page: request.page,
    limit: request.limit,
    search: request.search,
    region: request.region,
    status: request.status,
    view: request.view,
  }

  const params = Object.fromEntries(
    Object.entries(rawParams).filter(
      ([_, value]) => value !== undefined && value !== null && value !== '',
    ),
  )

  const response = await apiConfig.get<SuccessResponse<any[]>>(BASIN_ENDPOINTS.LIST, {
    params,
  })

  const responseData = response.data?.data || (Array.isArray(response.data) ? response.data : [])
  const meta = response.data?.meta || undefined

  if (request.view === 'option' || request.view === 'optionmap') {
    const options = responseData.map((item: any) => ({
      label: item.name ?? item.label ?? '',
      value: item.uid ?? item.value ?? '',
      country: item.country ?? '',
      region: item.region ?? '',
      area: item.area ?? item.areaM2 ?? 0,
    }))
    return [options, meta]
  }

  return [mapToBasinOverview(responseData), meta]
}

export const fetchBasin = async (id: string): Promise<BasinDetailResponse> => {
  const response = await apiConfig.get<SuccessResponse<BasinDetailResponse>>(
    BASIN_ENDPOINTS.DETAIL(id),
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const fetchCreateBasin = async (
  request: BasinCreateRequest,
): Promise<BasinCreateResponse> => {
  const response = await apiConfig.post<SuccessResponse<BasinCreateResponse>>(
    BASIN_ENDPOINTS.CREATE,
    request,
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const fetchUpdateBasin = async (
  id: string,
  request: BasinCreateRequest,
): Promise<BasinCreateResponse> => {
  const response = await apiConfig.put<SuccessResponse<BasinCreateResponse>>(
    BASIN_ENDPOINTS.UPDATE(id),
    request,
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const fetchDeleteBasin = async (id: string): Promise<void> => {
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

export const fetchBasinSummary = async (): Promise<BasinSummaryResponse> => {
  const response = await apiConfig.get<SuccessResponse<BasinSummaryResponse>>(
    BASIN_ENDPOINTS.SUMMARY,
  )

  return response.data.data
}
