import type {
  ProjectDetailMetricsResponse,
  ProjectDetailStructuredResponse,
  ProjectOverviewResponse,
  SimulationMethodMetrics,
  MetricResponse,
  ProjectDetailSimulationResponse,
} from '@/modules/project/types/api'
import type {
  ProjectOverview,
  ProjectDetailStructured,
  ProjectDetailSimulation,
  SimulationPeriod,
} from '@/modules/project/types/project'
import { METHOD_LABELS, formatMethods, type Methods } from '@/core/types/constant'
import { toNumber } from '@/core/utils/number'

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

export const mapToProjectDetailStructured = (
  data: ProjectDetailStructuredResponse,
): ProjectDetailStructured => {
  return {
    id: data.uid || '',
    name: data.name || '',
    type: data.type || 'project',
    status: data.status || null,
    method: formatMethods(Array.isArray(data.methods) ? data.methods : [], ' & ') || null,
    nse: data.nse !== null && data.nse !== undefined ? String(data.nse) : null,
    rmse: data.rmse !== null && data.rmse !== undefined ? String(data.rmse) : null,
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

  return {
    simulationUid: data.simulationUid || '',
    name: data.displayName || data.simulationName || '',
    status: data.status || '',
    resolution: data.resolution === 'biweekly' ? 'biweekly' : 'monthly',
    methods,
    periods,
  }
}
