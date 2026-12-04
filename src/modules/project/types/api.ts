import type { Methods, InputResolution, OutputResolution } from '@/core/types/constant'
import type { ProjectStatus, ProjectParameters } from '@/modules/project/types/project'
import type { MetaResponse, SuccessResponse, SelectOption } from '@/core/types/api_common'
import { DATASET_ENDPOINTS, PROJECT_ENDPOINTS, SIMULATION_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'

import {
  mapToProjectOverview,
  mapToProjectDetailMetrics,
  mapToProjectDetailSimulation,
  mapToCalibrationOverview,
} from '@/modules/project/types/mapper'
import type { ProjectDetailSimulation, CalibrationOverview } from '@/modules/project/types/project'

export type RegressionMetricKey = 'nse' | 'rmse' | 'pbias' | 'coefficientOfDetermination'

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
  /** Values come as decimal strings (e.g. "0.4500") and may be null */
  parameters: Partial<Record<keyof ProjectParameters, string | number | null>>
}

export interface ProjectDetailStructuredResponse {
  uid: string
  name: string
  type: string
  status: ProjectStatus | string | null
  methods: Methods[]
  /** Keyed by method, values as decimal strings: { 'fj-mock': { nse: '0.9571', ... } } */
  metrics: Partial<Record<Methods, Partial<Record<RegressionMetricKey, string | number | null>>>>
  date: string | null
  hasChild: boolean
  child?: ProjectDetailStructuredResponse[]
}

export interface SimulationMethodMetrics {
  nse?: MetricResponse[]
  rmse?: MetricResponse[]
  pbias?: MetricResponse[]
  coefficientOfDetermination?: MetricResponse[]
}

export interface ProjectDetailMetricsResponse {
  uid?: string
  name?: string
  type?: string
  status?: ProjectStatus | string | null
  methods?: Methods[]
  /** Keyed by method as the API sends it: 'fj-mock' | 'nreca' */
  metrics?: Partial<Record<Methods, SimulationMethodMetrics>>
}

export interface ProjectCreateRequest {
  name: string
  isScenario: boolean
  parentProjectId?: string
  basinId: string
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

export interface MethodCalculationResponse {
  startSoilMoisture?: number | null
  endSoilMoisture?: number | null
  startGroundwaterStorage?: number | null
  actualEvapotranspiration?: number | null
  netInput?: number | null
  deltaSoilMoisture?: number | null
  waterSurplus?: number | null
  drawdown?: number | null
  infiltration?: number | null
  directRunoff?: number | null
  groundwaterStorage?: number | null
  baseflow?: number | null
  totalDischarge?: number | null
  totalRunOff?: number | null
  q20?: number | null
  q50?: number | null
  q80?: number | null
  nominal?: number | null
  moistureRatio?: number | null
  waterBalance?: number | null
  waterExcess?: number | null
  excessMoistureRatio?: number | null
  deltaSs?: number | null
  directSurfaceFlow?: number | null
  recharge?: number | null
  groundwaterFlow?: number | null
  groundwaterStorageEnd?: number | null
}

export interface SimulationResultResponse {
  date: string
  periodIndex: number
  label: string
  rainyDays: number
  rainfallInMm: number
  evapotranspirationInMm: number
  observedDischarge: number | null
  methods: Partial<Record<Methods, MethodCalculationResponse>>
}

/** Flow duration curve values of one method over the whole simulation */
export interface FdcMetricResponse {
  q20?: number | null
  q50?: number | null
  q80?: number | null
}

export interface ProjectDetailSimulationResponse {
  simulationUid: string
  simulationName: string
  displayName: string
  status: string
  projectUid: string
  calibrationUid: string | null
  resolution: OutputResolution
  methods: Methods[]
  units: Record<string, string>
  results: SimulationResultResponse[]

  /** Keyed by method as the API sends it: 'fj-mock' | 'nreca' */
  metrics?: Partial<Record<Methods, SimulationMethodMetrics>>

  /** Values come as decimal strings (e.g. "0.4500"); null on /projects/{uid}/simulation (baseline) */
  parameters: Partial<Record<keyof ProjectParameters, string | number | null>> | null

  /** One set of FDC values per method, keyed like `metrics` */
  fdc?: Partial<Record<Methods, FdcMetricResponse>>
}

export interface CalibrationOverviewRequest {
  page?: number
  limit?: number
  order?: 'asc' | 'desc' | 'ASC' | 'DESC'
  orderBy?: string
}

export interface CalibrationParameterChangeResponse {
  key: string
  previous: string | number | null
  calibrated: string | number | null
}

export interface CalibrationOverviewResponse {
  uid: string
  name: string
  status: ProjectStatus | string | null
  parameterChange: CalibrationParameterChangeResponse[]
}

export interface CalibrationCreateRequest {
  infiltrationCoefficient: number
  soilMoistureCapacity: number
  exposedSurfaceFactor: number
  runoffCoefficient: number
  baseflowFactor: number
  initialSoilMoisture: number
  initialGroundwaterStorage: number
  soilHeatFluxDensity: number
  shortcutConstant: number
  correctionFactor: number
  aerodynamicRoughnessMultiplier: number
  staticBuoyancyConstant: number
  windSensitivityScalingFactor: number
  angstromRegressionConstant: number
  albedo: number
}

export interface CalibrationCreateResponse {
  uid: string
  name: string
  projectUid: string
  status: string
}

export interface ProjectSummaryResponse {
  totalProjects: number
  totalDraft: number
  totalReadyToRun: number
  totalRunning: number
  totalCompleted: number
  totalFailed: number
}

/** Body of PATCH /projects/{uid}. Parameters are decimals with up to 4 decimal places */
export interface ProjectUpdateRequest {
  name: string
  isScenario: boolean
  basinId?: string
  parentProject?: string
  resolution: OutputResolution
  methods: Methods[]

  /** value : 0 - 1 */
  infiltrationCoefficient: number
  runoffCoefficient: number
  baseflowFactor: number
  exposedSurfaceFactor: number

  /** value : gt 0 */
  soilMoistureCapacity: number

  /** value : 0 - soilMoistureCapacity */
  initialSoilMoisture: number

  /** value : gte 0 */
  initialGroundwaterStorage: number

  /** ET Constant */
  soilHeatFluxDensity: number
  shortcutConstant: number
  correctionFactor: number
  aerodynamicRoughnessMultiplier: number
  staticBuoyancyConstant: number
  windSensitivityScalingFactor: number
  angstromRegressionConstant: number
  albedo: number

  /** Dataset */
  datasetId?: string
}

export interface ProjectUpdateResponse {
  uid: string
  name: string
  status: ProjectStatus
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

export const fetchRunProjectSimulation = async (id: string): Promise<void> => {
  await apiConfig.post<SuccessResponse<null>>(PROJECT_ENDPOINTS.SIMULATE(id))
}

export const fetchProjectDetailSimulation = async (
  id: string,
): Promise<ProjectDetailSimulation | null> => {
  const response = await apiConfig.get<SuccessResponse<ProjectDetailSimulationResponse>>(
    PROJECT_ENDPOINTS.DETAIL_SIMULATION(id),
  )

  const responseData = response.data?.data
  return responseData ? mapToProjectDetailSimulation(responseData) : null
}

export const fetchSimulationDetail = async (
  simulationId: string,
): Promise<ProjectDetailSimulation | null> => {
  const response = await apiConfig.get<SuccessResponse<ProjectDetailSimulationResponse>>(
    SIMULATION_ENDPOINTS.DETAIL(simulationId),
  )

  const responseData = response.data?.data
  return responseData ? mapToProjectDetailSimulation(responseData) : null
}

export const fetchCalibrationSimulation = async (
  id: string,
  calibrationId: string,
): Promise<ProjectDetailSimulation | null> => {
  const response = await apiConfig.get<SuccessResponse<ProjectDetailSimulationResponse>>(
    PROJECT_ENDPOINTS.CALIBRATION_SIMULATION(id, calibrationId),
  )

  const responseData = response.data?.data
  return responseData ? mapToProjectDetailSimulation(responseData) : null
}

export const fetchCalibrations = async (
  id: string,
  request: CalibrationOverviewRequest = {
    page: 1,
    limit: 10,
  },
): Promise<[CalibrationOverview[], MetaResponse | undefined]> => {
  const rawParams: Record<string, unknown> = {
    page: request.page,
    limit: request.limit,
    order: request.order,
    orderBy: request.orderBy,
  }

  const params = Object.fromEntries(
    Object.entries(rawParams).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  )

  const response = await apiConfig.get<SuccessResponse<CalibrationOverviewResponse[]>>(
    PROJECT_ENDPOINTS.CALIBRATION_LIST(id),
    {
      params,
    },
  )

  const responseData = response.data?.data || []
  const meta = response.data?.meta || undefined

  return [mapToCalibrationOverview(responseData), meta]
}

export const fetchCreateCalibration = async (
  id: string,
  request: CalibrationCreateRequest,
): Promise<CalibrationCreateResponse> => {
  const response = await apiConfig.post<SuccessResponse<CalibrationCreateResponse>>(
    PROJECT_ENDPOINTS.CALIBRATION_CREATE(id),
    request,
  )

  return response.data?.data
}

export const fetchProjectSummary = async (): Promise<ProjectSummaryResponse> => {
  const response = await apiConfig.get<SuccessResponse<ProjectSummaryResponse>>(
    PROJECT_ENDPOINTS.SUMMARY,
  )

  return response.data.data
}

export const fetchUpdateProject = async (
  id: string,
  request: ProjectUpdateRequest,
): Promise<ProjectUpdateResponse> => {
  const response = await apiConfig.patch<SuccessResponse<ProjectUpdateResponse>>(
    PROJECT_ENDPOINTS.UPDATE(id),
    request,
  )

  return response.data?.data || (Array.isArray(response.data) ? response.data : [])
}

export const fetchDeleteProject = async (id: string): Promise<void> => {
  await apiConfig.delete(PROJECT_ENDPOINTS.DELETE(id))
}
