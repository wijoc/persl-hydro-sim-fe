import type { Methods, InputResolution, OutputResolution } from '@/core/types/constant'
import type { ProjectStatus, ProjectParameters } from '@/modules/project/types/project'
import type { MetaResponse, SuccessResponse, SelectOption } from '@/core/types/api_common'
import { PROJECT_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

import { mapToProjectOverview, mapToProjectDetailMetrics } from '@/modules/project/types/mapper'

export type MetricResponse = {
  simulationUid?: string
  simulationName?: string
  value: number | string | null
  date: string | null
}

export interface ProjectOverviewRequest {
  page?: number
  limit?: number
  search?: string
  order?: 'asc' | 'desc' | 'ASC' | 'DESC'
  orderBy?: string
  status?: ProjectStatus
  basin?: string
  view?: 'overview' | 'option'
  methods?: Methods[]
}

export interface ProjectOverviewResponse {
  uid: string
  name: string
  parent?: {
    uid: string
    name: string
  }
  basin: {
    uid: string
    name: string
  }
  dataset?: {
    uid: string
    name: string
    input_resolution: InputResolution
    startDate: string
    endDate: string
  }
  methods: Methods[]
  resolution: OutputResolution
  status: ProjectStatus
  lastSimulationRun: string
}

export interface ProjectDetailResponse {
  uid: string
  name: string
  isScenario: boolean
  parentProject?: {
    uid: string
    name: string
  }
  basin: {
    uid: string
    name: string
    country: string
    status: string
  }
  resolution: OutputResolution
  methods: Methods[]
  status: ProjectStatus
  dataset?: {
    uid: string
    name: string
    startDate: string
    endDate: string
  }
  lastSimulationRun: string
  parameters: ProjectParameters
}

export interface ProjectDetailStructuredResponse {
  uid: string
  name: string
  type: string
  status: ProjectStatus | string | null
  methods: Methods[]
  nse: number | string | null
  rmse: number | string | null
  date: string | null
  hasChild: boolean
  child?: ProjectDetailStructuredResponse[]
}

export type SimulationMetricKey = 'nse' | 'rmse' | 'pbias' | 'coefficientOfDetermination'

export interface SimulationMethodMetrics {
  nse?: MetricResponse[]
  rmse?: MetricResponse[]
  pbias?: MetricResponse[]
  coefficientOfDetermination?: MetricResponse[]
}

export type KnownSimulationMethod = 'fjMock' | 'nreca'
export type SimulationMethodKey = KnownSimulationMethod | (string & {})

export interface ProjectDetailMetricsResponse {
  uid?: string
  name?: string
  type?: string
  status?: ProjectStatus | string | null
  methods?: Methods[]
  metrics?: {
    fjMock?: SimulationMethodMetrics
    nreca?: SimulationMethodMetrics
    [key: string]: SimulationMethodMetrics | undefined
  }
}

export interface ProjectCreateRequest {
  name: string
  isScenario: boolean
  parentProject?: string
  basin: string
  resolution: OutputResolution
  methods: Methods[]
  infiltrationCoefficient: number
  runoffCoefficient: number
  soilMoistureCapacity: number
  baseflowFactor: number
  exposedSurfaceFactor: number
  soilHeatFluxDensity: number
  shortcutConstant: number
  correctionFactor: number
  aerodynamicRoughnessMultiplier: number
  staticBuoyancyConstant: number
  windSensitivityScalingFactor: number
  angstromRegressionConstant: number
  albedo: number
  initialSoilMoisture: number
  initialGroundwaterStorage: number
  cParameter: number
  dataset?: string
}

export interface ProjectCreateResponse {
  uid: string
  name: string
}

export const fetchProjects = async (
  request: ProjectOverviewRequest = {
    page: 1,
    limit: 10,
  },
): Promise<[any[], MetaResponse | undefined]> => {
  const rawParams: Record<string, any> = {
    page: request.page,
    limit: request.limit,
    search: request.search,
    status: request.status,
    basin: request.basin,
    methods: request.methods,
    order: request.order,
    orderBy: request.orderBy,
    view: request.view,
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

  const response = await apiConfig.get<SuccessResponse<ProjectOverviewResponse[]>>(
    PROJECT_ENDPOINTS.LIST,
    {
      params,
    },
  )

  const responseData = response.data?.data || (Array.isArray(response.data) ? response.data : [])
  const meta = response.data?.meta || undefined

  if (request.view === 'option') {
    const options: SelectOption[] = responseData.map((item: any) => ({
      label: item.name ?? item.label ?? '',
      value: item.uid ?? item.value ?? '',
    }))
    return [options, meta]
  }

  return [mapToProjectOverview(responseData), meta]
}

export const fetchProject = async (id: string): Promise<ProjectDetailResponse> => {
  const response = await apiConfig.get<SuccessResponse<ProjectDetailResponse>>(
    PROJECT_ENDPOINTS.DETAIL(id),
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const fetchProjectDetailStructured = async (
  id: string,
): Promise<ProjectDetailStructuredResponse[]> => {
  const response = await apiConfig.get<
    SuccessResponse<ProjectDetailStructuredResponse | ProjectDetailStructuredResponse[]>
  >(PROJECT_ENDPOINTS.DETAIL_STRUCTURED(id))

  const resData = response.data?.data
  if (Array.isArray(resData)) return resData
  if (resData) return [resData]
  return []
}

export const fetchProjectDetailMetric = async (
  id: string,
): Promise<ProjectDetailMetricsResponse> => {
  const response = await apiConfig.get<SuccessResponse<ProjectDetailMetricsResponse>>(
    PROJECT_ENDPOINTS.DETAIL_METRICS(id),
  )

  const responseData = response.data?.data
  return responseData
    ? mapToProjectDetailMetrics(responseData)
    : ({} as ProjectDetailMetricsResponse)
}

export const fetchCreateProject = async (
  request: ProjectCreateRequest,
): Promise<ProjectCreateResponse> => {
  const response = await apiConfig.post<SuccessResponse<ProjectCreateResponse>>(
    PROJECT_ENDPOINTS.CREATE,
    request,
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}
