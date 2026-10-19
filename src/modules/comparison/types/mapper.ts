import { METHOD_LABELS, type Methods } from '@/core/types/constant'
import { toNumber } from '@/core/utils/number'
import type {
  MetricResponse,
  ProjectDetailSimulationResponse,
  SimulationMethodMetrics,
} from '@/modules/project/types/api'
import { mapToProjectDetailSimulation } from '@/modules/project/types/mapper'
import type { ComparedSimulation, RegressionMetrics } from '@/modules/comparison/types/comparison'

/** Each metric is a list of runs; use the entry of this simulation, else the first one */
const pickMetricValue = (entries: MetricResponse[] | undefined, simulationUid: string) => {
  const list = Array.isArray(entries) ? entries : []
  const entry = list.find((item) => item.simulationUid === simulationUid) ?? list[0]
  return toNumber(entry?.value)
}

const mapRegressionMetrics = (
  metrics: Partial<Record<Methods, SimulationMethodMetrics>> | undefined,
  simulationUid: string,
): Partial<Record<Methods, RegressionMetrics>> => {
  const mapped: Partial<Record<Methods, RegressionMetrics>> = {}
  Object.entries(metrics ?? {}).forEach(([method, values]) => {
    if (!values || !(method in METHOD_LABELS)) return
    mapped[method as Methods] = {
      nse: pickMetricValue(values.nse, simulationUid),
      rmse: pickMetricValue(values.rmse, simulationUid),
      pbias: pickMetricValue(values.pbias, simulationUid),
      rSquare: pickMetricValue(values.coefficientOfDetermination, simulationUid),
    }
  })
  return mapped
}

export const mapToComparedSimulations = (
  data: ProjectDetailSimulationResponse[],
): ComparedSimulation[] =>
  (Array.isArray(data) ? data : []).map((item) => ({
    ...mapToProjectDetailSimulation(item),
    projectUid: item.projectUid || '',
    calibrationUid: item.calibrationUid ?? null,
    metrics: mapRegressionMetrics(item.metrics, item.simulationUid),
  }))
