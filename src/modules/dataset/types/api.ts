import type { EtSource, InputResolution, NormalizationMode } from '@/core/types/constant'
import { DATASET_ENDPOINTS } from '@/api/endpoints'
import type { MetaResponse, SuccessResponse } from '@/core/types/api_common'

import type { DatasetStatus, MetricStats } from '@/modules/dataset/types/dataset'

import { isAxiosError } from 'axios'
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

/** Filters of the dataset overview page. They are single selects, so search, status and basin
 * always have a value (an empty value means "All"). Narrower than DatasetOverviewRequest so
 * they fit the inputs, and can still be passed to fetchDatasets */
export interface DatasetFilterRequest extends DatasetOverviewRequest {
  search: string
  status: string | null
  basin: string
}

export interface DatasetOverviewResponse {
  uid: string
  name: string
  etSource: EtSource
  dateRange: {
    start: string
    end: string
  }
  normalizationMode: NormalizationMode
  resolution: InputResolution
  status: DatasetStatus
  basin: {
    uid: string
    name: string
  } | null
  projectCount: number
}

export interface DatasetCreateRequest {
  name: string
  basinId: string

  /** Full dates, YYYY-MM-DD */
  startDate: string
  endDate: string

  resolution: InputResolution
  normalizationMode: NormalizationMode
  etSource: EtSource
  file?: File
}

export interface DatasetBaseResponse {
  uid: string
  name: string
}

/** Create only : fileUploaded is true when the time-series file was stored with the dataset.
 * The dataset is still a draft until validate runs */
export interface DatasetCreateResponse extends DatasetBaseResponse {
  fileUploaded: boolean
}

/** Climate value of a manually added row : either an average, or min and max */
export interface PenmanMetricInput {
  mode: 'avg' | 'min_max'
  avg: number | null
  min: number | null
  max: number | null
}

export interface PenmanInput {
  temperature: PenmanMetricInput
  humidity: PenmanMetricInput
  windSpeed: PenmanMetricInput
  pressure: PenmanMetricInput

  /** Radiation source : at least one of these three is required, the others may be null */
  solarRadiation: PenmanMetricInput | null
  sunlightFraction: PenmanMetricInput | null
  sunshineHours: PenmanMetricInput | null

  /** Optional, in metres */
  windSpeedHeight: number | null
}

/** One time-series row added by hand (PUT datasets/{id}/input-timeseries) */
export interface DatasetTimeseriesInputRequest {
  /** YYYY-MM-DD for daily / biweekly, YYYY-MM for monthly */
  date: string

  /** Required for biweekly 1 or 2 :
   * - 1 = days 1-15,
   * - 2 = day 16 to end of month */
  periodIndex: number

  /** Required for daily */
  rainyDays: number

  /** Required for daily / biweekly, and for Penman ET sources */
  rainfallInMm: number | null

  /** Required for monthly */
  observedDischarge: number | null

  /** Required when the ET source is manual */
  evapotranspirationInMm: number | null

  /** Required when the ET source is a Penman method; null for manual */
  penman: PenmanInput | null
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
  uid?: string
  date: string
  rainfallInMm: number | null
  evapotranspirationInMm: number | null

  /** Climate data is only stored for Penman datasets; null for Manual */
  temperature: MetricStats | null
  humidity: MetricStats | null
  windSpeed: MetricStats | null
  pressure: MetricStats | null

  /** Radiation : one of these three is filled, as given in the uploaded file */
  solarRadiation: number | null
  sunlightFraction: number | null
  sunShineHours: number | null

  observedDischargeQ: number | null
  status: string

  /** Needed to pre-fill the edit form. Optional until the backend returns them;
   * when missing, the form falls back to its defaults */
  periodIndex?: number
  rainyDays?: number
  windSpeedHeight?: number | null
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
  /** Optional : needed to pre-fill the edit form. When missing, the user picks it again */
  normalizationMode?: NormalizationMode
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
  totalDatasetsWithProject: number
}

export interface DuplicateDatasetRequest {
  name?: string
  includeTimeseries: boolean // Default is false
}

export interface ActionDatasetResponse {
  uid: string
  name: string
}

/** Validate returns the status it ended in : valid, or on-queue-normalization in automatic mode */
export interface DatasetValidateResponse extends ActionDatasetResponse {
  status: DatasetStatus
}

/** PATCH : only the fields the dataset's status allows are sent */
export interface DatasetEditRequest {
  name?: string
  basinId?: string

  /** Full dates, YYYY-MM-DD */
  startDate?: string
  endDate?: string

  resolution?: InputResolution
  normalizationMode?: NormalizationMode
  etSource?: EtSource
}

export interface DatasetEditResponse {
  uid: string
  name: string
  status: DatasetStatus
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

/** input-timeseries and upload-timeseries return 409 when the dataset is
 * on-queue-normalization, normalizing or normalized */
export const isDatasetLockedError = (error: unknown): boolean => {
  return isAxiosError(error) && error.response?.status === 409
}

/** Get response error message */
export const getDatasetApiErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError(error) && error.response?.data) {
    const data = error.response.data
    if (data.errors) {
      const firstFieldErrors = Object.values(data.errors)[0] as string[] | undefined
      if (firstFieldErrors && firstFieldErrors.length > 0) {
        return firstFieldErrors[0]!
      }
    }
    if (data.message) {
      return data.message
    }
  }
  return fallback
}

export const fetchInputDatasetRow = async (
  id: string,
  request: DatasetTimeseriesInputRequest,
): Promise<DatasetBaseResponse> => {
  const response = await apiConfig.put<SuccessResponse<DatasetBaseResponse>>(
    DATASET_ENDPOINTS.INPUT_TIMESERIES(id),
    request,
  )

  return response.data.data
}

export const fetchUploadDatasetTimeseries = async (
  id: string,
  file: File,
): Promise<DatasetBaseResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiConfig.patch<SuccessResponse<DatasetBaseResponse>>(
    DATASET_ENDPOINTS.UPLOAD_TIMESERIES(id),
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  )

  return response.data.data
}

export const fetchDeleteDatasetTimeseries = async (
  id: string,
  timeseriesId: string,
): Promise<void> => {
  await apiConfig.delete(DATASET_ENDPOINTS.DELETE_TIMESERIES(id, timeseriesId))
}

export const fetchDeleteDataset = async (id: string): Promise<void> => {
  await apiConfig.delete(DATASET_ENDPOINTS.DELETE(id))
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

export const fetchDuplicateDataset = async (
  id: string,
  request: DuplicateDatasetRequest,
): Promise<ActionDatasetResponse> => {
  const response = await apiConfig.post<SuccessResponse<ActionDatasetResponse>>(
    DATASET_ENDPOINTS.DUPLICATE(id),
    request,
  )

  return response.data.data
}

export const fetchValidateDataset = async (id: string): Promise<DatasetValidateResponse> => {
  const response = await apiConfig.post<SuccessResponse<DatasetValidateResponse>>(
    DATASET_ENDPOINTS.VALIDATE(id),
  )

  return response.data.data
}

export const fetchNormalizeDataset = async (id: string): Promise<ActionDatasetResponse> => {
  const response = await apiConfig.post<SuccessResponse<ActionDatasetResponse>>(
    DATASET_ENDPOINTS.NORMALIZE(id),
  )

  return response.data.data
}

export const fetchEditDataset = async (
  id: string,
  request: DatasetEditRequest,
): Promise<DatasetEditResponse> => {
  const response = await apiConfig.patch<SuccessResponse<DatasetEditResponse>>(
    DATASET_ENDPOINTS.UPDATE(id),
    request,
  )

  return response.data.data
}
