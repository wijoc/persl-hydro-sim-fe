import type {
  ProjectDetailMetricsResponse,
  ProjectDetailStructuredResponse,
  ProjectOverviewResponse,
  SimulationMethodMetrics,
  MetricResponse,
  ProjectDetailSimulationResponse,
  CalibrationOverviewResponse,
  CalibrationParameterChangeResponse,
} from '@/modules/project/types/api'
import type {
  ProjectOverview,
  ProjectDetailStructured,
  ProjectDetailSimulation,
  SimulationPeriod,
  SimulationFdc,
  CalibrationOverview,
  CalibrationParameterChange,
  StructuredMethodMetrics,
  ProjectParameters,
} from '@/modules/project/types/project'
import { METHOD_LABELS, formatMethods, type Methods } from '@/core/types/constant'
import { toNumber } from '@/core/utils/number'
import { snakeToCamel, snakeToTitle } from '@/core/utils/string'
import { PROJECT_PARAMETER_FIELDS } from '@/modules/project/types/constants'

export const mapToProjectOverview = (data: ProjectOverviewResponse[] = []): ProjectOverview[] => {
  if (!Array.isArray(data)) return []

  return data.map((item) => ({
    uid: item.uid || '',
    name: item.name || '',
    parent: item.parent
      ? {
          uid: item.parent?.uid || '',
          name: item.parent?.name || '',
        }
      : undefined,
    basin: {
      uid: item.basin?.uid || '',
      name: item.basin?.name || '',
    },
    dataset: item.dataset
      ? {
          uid: item.dataset.uid || '',
          name: item.dataset.name || '',
          input_resolution: item.dataset.input_resolution,
          startDate: item.dataset.startDate,
          endDate: item.dataset.endDate,
        }
      : undefined,
    methods: Array.isArray(item.methods) ? item.methods : [],
    resolution: item.resolution || '',
    status: item.status || '',
    lastSimulationRun: item.lastSimulationRun || '',
  }))
}

const mapStructuredMetrics = (
  metrics: ProjectDetailStructuredResponse['metrics'] | undefined,
): StructuredMethodMetrics[] => {
  if (!metrics) return []

  const result: StructuredMethodMetrics[] = []
  for (const [method, values] of Object.entries(metrics)) {
    if (!values || !isMethod(method)) continue

    result.push({
      method,
      label: METHOD_LABELS[method],
      nse: toNumber(values.nse),
      rmse: toNumber(values.rmse),
      pbias: toNumber(values.pbias),
      coefficientOfDetermination: toNumber(values.coefficientOfDetermination),
    })
  }
  return result
}

export const mapToProjectDetailStructured = (
  data: ProjectDetailStructuredResponse,
): ProjectDetailStructured => {
  return {
    id: data.uid || '',
    name: data.name || '',
    type: data.type || 'project',
    status: data.status || null,
    method: formatMethods(Array.isArray(data.methods) ? data.methods : [], ' & ') || null,
    metrics: mapStructuredMetrics(data.metrics),
    date: data.date || null,
    hasChild: Boolean(data.hasChild),
    _expanded: true,
    children: Array.isArray(data.child)
      ? data.child.map((childItem) => mapToProjectDetailStructured(childItem))
      : [],
  }
}

export const mapToProjectDetailStructuredList = (
  data: ProjectDetailStructuredResponse[] = [],
): ProjectDetailStructured[] => {
  if (!Array.isArray(data)) return []
  return data.map(mapToProjectDetailStructured)
}

const mapMetricList = (list?: MetricResponse[]): MetricResponse[] => {
  if (!Array.isArray(list)) return []
  return list.map((item: any) => ({
    simulationUid: item.simulationUid ?? item.simulation_uid ?? '',
    simulationName: item.simulationName ?? item.simulation_name ?? '',
    value: item.value !== undefined ? item.value : null,
    date: item.date ?? null,
  }))
}

const mapMethodMetrics = (
  metrics?: SimulationMethodMetrics,
): SimulationMethodMetrics | undefined => {
  if (!metrics) return undefined
  return {
    nse: mapMetricList(metrics.nse),
    rmse: mapMetricList(metrics.rmse),
    pbias: mapMetricList(metrics.pbias),
    coefficientOfDetermination: mapMetricList(metrics.coefficientOfDetermination),
  }
}

export const mapToProjectDetailMetrics = (
  data?: ProjectDetailMetricsResponse,
): ProjectDetailMetricsResponse => {
  if (!data) return {} as ProjectDetailMetricsResponse

  // Keep only known method keys ('fj-mock', 'nreca'), exactly as the API sends them
  const mappedMetrics: Partial<Record<Methods, SimulationMethodMetrics>> = {}
  if (data.metrics) {
    for (const [key, value] of Object.entries(data.metrics)) {
      if (value && isMethod(key)) {
        mappedMetrics[key] = mapMethodMetrics(value)
      }
    }
  }

  return {
    uid: data.uid || '',
    name: data.name || '',
    type: data.type || '',
    status: data.status || null,
    methods: Array.isArray(data.methods) ? data.methods : [],
    metrics: mappedMetrics,
  }
}

const isMethod = (method: string): method is Methods => method in METHOD_LABELS

/** API parameters come as decimal strings and may be null; a missing value becomes 0 */
export const mapToProjectParameters = (
  data: Partial<Record<keyof ProjectParameters, string | number | null>> | null | undefined,
): ProjectParameters => {
  const result = {} as ProjectParameters
  for (const field of PROJECT_PARAMETER_FIELDS) {
    result[field.key] = toNumber(data?.[field.key]) ?? 0
  }
  return result
}

export const mapToProjectDetailSimulation = (
  data: ProjectDetailSimulationResponse,
): ProjectDetailSimulation => {
  const methods = (Array.isArray(data.methods) ? data.methods : []).filter(isMethod)
  const results = Array.isArray(data.results) ? data.results : []

  // periodIndex restarts every month in biweekly results (1, 2, 1, 2, ...), so order by date
  const periods: SimulationPeriod[] = [...results]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((row) => ({
      periodIndex: row.periodIndex,
      label: row.label || '',
      date: row.date || '',
      rainfall: toNumber(row.rainfallInMm),
      evapotranspiration: toNumber(row.evapotranspirationInMm),
      observedDischarge: toNumber(row.observedDischarge),
      methods: Object.fromEntries(
        methods.map((method) => [
          method,
          {
            totalDischarge: toNumber(row.methods?.[method]?.totalDischarge),
            totalRunOff: toNumber(row.methods?.[method]?.totalRunOff),
            q20: toNumber(row.methods?.[method]?.q20),
            q50: toNumber(row.methods?.[method]?.q50),
            q80: toNumber(row.methods?.[method]?.q80),
          },
        ]),
      ),
    }))

  const fdc: Partial<Record<Methods, SimulationFdc>> = {}
  for (const method of methods) {
    const values = data.fdc?.[method]
    if (values) {
      fdc[method] = {
        q20: toNumber(values.q20),
        q50: toNumber(values.q50),
        q80: toNumber(values.q80),
      }
    }
  }

  return {
    simulationUid: data.simulationUid || '',
    name: data.displayName || data.simulationName || '',
    status: data.status || '',
    projectUid: data.projectUid || '',
    calibrationUid: data.calibrationUid || null,
    resolution: data.resolution === 'biweekly' ? 'biweekly' : 'monthly',
    methods,
    periods,
    fdc,
    parameters: data.parameters ? mapToProjectParameters(data.parameters) : null,
  }
}

/** Format data from response
 * "150.0000" → "150", "0.8500" → "0.85"; non numeric values are shown as they are
 * */
const formatParameterValue = (value: string | number | null): string => {
  /** Missing value counts as 0, same as the Parameter Adjustment form */
  if (value === null || value === undefined || value === '') return '0'
  const number = toNumber(value)
  return number === null ? String(value) : String(number)
}

const mapCalibrationParameterChange = (
  change: CalibrationParameterChangeResponse,
): CalibrationParameterChange => {
  const key = snakeToCamel(change.key || '')
  /** Known form fields have a label and unit, other parameters get a readable name */
  const field = PROJECT_PARAMETER_FIELDS.find((item) => item.key === key)

  return {
    key,
    label: field ? field.label : snakeToTitle(change.key || ''),
    unit: field ? field.unit : '',
    previous: formatParameterValue(change.previous),
    calibrated: formatParameterValue(change.calibrated),
  }
}

export const mapToCalibrationOverview = (
  data: CalibrationOverviewResponse[] = [],
): CalibrationOverview[] => {
  if (!Array.isArray(data)) return []

  return data.map((item) => ({
    uid: item.uid || '',
    name: item.name || '',
    status: item.status || null,
    parameterChanges: Array.isArray(item.parameterChange)
      ? item.parameterChange.map(mapCalibrationParameterChange)
      : [],
  }))
}
