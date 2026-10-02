import type {
  ProjectDetailMetricsResponse,
  ProjectDetailStructuredResponse,
  ProjectOverviewResponse,
  SimulationMethodMetrics,
} from '@/modules/project/types/api'
import type { ProjectOverview, ProjectDetailStructured } from '@/modules/project/types/project'
import { METHOD_LABELS } from '@/core/types/constant'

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



const formatMethods = (methods?: string[]): string | null => {
  if (!methods || !Array.isArray(methods) || methods.length === 0) return null
  return methods.map((m) => METHOD_LABELS[m] || m).join(' & ')
}

export const mapToProjectDetailStructured = (
  data: ProjectDetailStructuredResponse,
): ProjectDetailStructured => {
  return {
    id: data.uid || '',
    name: data.name || '',
    type: data.type || 'project',
    status: data.status || null,
    method: formatMethods(data.methods),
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

const mapMethodMetrics = (metrics?: SimulationMethodMetrics): SimulationMethodMetrics | undefined => {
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

  const mappedMetrics: Record<string, SimulationMethodMetrics | undefined> = {}
  if (data.metrics) {
    for (const [key, value] of Object.entries(data.metrics)) {
      if (value) {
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

