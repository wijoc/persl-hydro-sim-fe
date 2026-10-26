import type { EtSource, InputResolution, NormalizationMode } from '@/core/types/constant'
import { DATASET_ENDPOINTS } from '@/api/endpoints'
import type { MetaResponse, SuccessResponse } from '@/core/types/api_common'

import type { DatasetStatus, MetricStats } from '@/modules/dataset/types/dataset'

import { api as apiConfig } from '@/api/config'
import { mapToDatasetOverview } from '@/modules/dataset/types/mapper'

export interface DatasetOverviewRequest {
  page: number
  limit: number
  search?: string
  basin?: string
  etSource?: string
  resolution?: InputResolution
  status?: string | string[] | null
}

export interface DatasetOverviewResponse {
  uid: string
  name: string
  etSource: EtSource
  dateRange: {
    start: string
    end: string
  }
  resolution: InputResolution
  status: DatasetStatus
  basin: {
    uid: string
    name: string
  } | null
}

export interface DatasetCreateRequest {
  name: string
  basin_id: string
  startDate: string
  endDate: string
  resolution: InputResolution
  normalizationMode: NormalizationMode
  etSource: EtSource
  file?: File
}

export interface DatasetCreateResponse {
  uid: string
  name: string
}

export interface NormalizedDataRecordResponse {
  date: string
  periodIndex: number
  resolution: string
  rainyDays: number
  rainfallInMm: number | null
  evapotranspirationInMm: number | null
  solarRadiation: number | null
  sunlightFraction: number | null
  sunShineHours: number | null
  observedDischargeQ: number | null
  totalDays: number
}

export interface DatasetTimeseriesResponse {
  uid: string
  date: string
  rainfallInMm: number | null
  evapotranspirationInMm: number | null
  humidity: MetricStats | null
  windspeed: MetricStats | null
  pressure: MetricStats | null
  solarRadiation: MetricStats | null
  sunlightFraction: MetricStats | null
  sunshineHours: MetricStats | null
  observedDischargeQ: number | null
  status: string
}

export interface NormalizedTimeseriesResponse {
  monthly: NormalizedDataRecordResponse[]
  biweekly?: NormalizedDataRecordResponse[]
}

export interface DatasetDetailResponse {
  uid: string
  name: string
  etSource: EtSource
  dateRange: {
    start: string
    end: string
    year?: string
  }
  resolution: InputResolution
  status: DatasetStatus
  basin: {
    uid: string
    name: string
  }
  timeseries: DatasetTimeseriesResponse[]
  normalized: NormalizedTimeseriesResponse | null
}

export interface DatasetSummaryResponse {
  totalDatasets: number
  totalReadyToUse: number
  totalValidating: number
  totalNormalizing: number
  totalDatasetWithProject: number
}

export const fetchDatasets = async (
  request: DatasetOverviewRequest = {
    page: 1,
    limit: 10,
  },
): Promise<[any[], MetaResponse | undefined]> => {
  const rawParams: Record<string, any> = {
    page: request.page,
    limit: request.limit,
    search: request.search,
    status: Array.isArray(request.status) ? request.status.join(',') : request.status,
    basin: request.basin,
    // etSource: request.etSource,
    resolution: request.resolution,
  }

  const params = Object.fromEntries(
    Object.entries(rawParams).filter(
      ([_, value]) =>
        value !== undefined &&
        value !== null &&
        value !== '' &&
        (!Array.isArray(value) || value.length > 0),
    ),
  )

  const response = await apiConfig.get<SuccessResponse<any[]>>(DATASET_ENDPOINTS.LIST, {
    params,
  })

  const responseData = response.data?.data || (Array.isArray(response.data) ? response.data : [])
  const meta = response.data?.meta || undefined

  return [mapToDatasetOverview(responseData), meta]
}

export const fetchCreateDataset = async (
  request: DatasetCreateRequest,
): Promise<DatasetCreateResponse> => {
  const formData = new FormData()

  Object.entries(request).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value instanceof File ? value : String(value))
    }
  })

  const response = await apiConfig.post<SuccessResponse<DatasetCreateResponse>>(
    DATASET_ENDPOINTS.CREATE,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  )

  return (
    response.data?.data || (Array.isArray(response.data) ? (response.data as any) : ({} as any))
  )
}

export const fetchDataset = async (id: string): Promise<DatasetDetailResponse> => {
  const response = await apiConfig.get<SuccessResponse<DatasetDetailResponse>>(
    DATASET_ENDPOINTS.DETAIL(id),
  )

  return (
    response.data?.data || (Array.isArray(response.data) ? (response.data as any) : ({} as any))
  )
}

export const fetchDatasetSummary = async (): Promise<DatasetSummaryResponse> => {
  const response = await apiConfig.get<SuccessResponse<DatasetSummaryResponse>>(
    DATASET_ENDPOINTS.SUMMARY,
  )

  return response.data.data
}
