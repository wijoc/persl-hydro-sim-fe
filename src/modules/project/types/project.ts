import type { InputResolution } from '@/core/types/constant'

type MetricResponse = {
  simulationUid: string
  simulationName: string
  value: string | number | null
  date: string | null
}

export type ProjectStatus =
  | 'draft'
  | 'waiting_dataset'
  | 'ready'
  | 'running'
  | 'completed'
  | 'failed'
  | 'archived'

export interface ProjectParameters {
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
}

export interface ProjectOverview {
  uid: string
  name: string
  basin: {
    uid: string
    name: string
  }
  parent?: {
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
  methods: string[]
  resolution: string
  status: string
  lastSimulationRun: string
}

export interface ProjectDetailStructured {
  id: string
  name: string
  type: string
  status: string | null
  method: string | null
  nse: string | number | null
  rmse: string | number | null
  date: string | null
  hasChild: boolean
  _expanded?: boolean
  children: ProjectDetailStructured[]
}

export interface ProjectDetailMetrics {
  uid: string
  name: string
  type: string
  status: string | null
  methods: string[]
  nse: MetricResponse[]
  rmse: MetricResponse[]
  pbias: MetricResponse[]
  coefficientOfDetermination: MetricResponse[]
}
