import type { InputResolution } from '@/core/types/constant'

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
