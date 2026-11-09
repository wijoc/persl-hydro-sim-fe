import type { InputResolution, Methods, OutputResolution } from '@/core/types/constant'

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

/** Regression metrics of one method, e.g. the FJ Mock result of a simulation */
export interface StructuredMethodMetrics {
  method: Methods
  label: string
  nse: number | null
  rmse: number | null
  pbias: number | null
  coefficientOfDetermination: number | null
}

export interface ProjectDetailStructured {
  id: string
  name: string
  type: string
  status: string | null
  method: string | null
  /** One entry per method that has metrics, empty for project / calibration nodes */
  metrics: StructuredMethodMetrics[]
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

export interface SimulationMethodPeriod {
  totalDischarge: number | null
  totalRunOff: number | null
  q20: number | null
  q50: number | null
  q80: number | null
}

/** Flow duration curve values of one method over the whole simulation */
export interface SimulationFdc {
  q20: number | null
  q50: number | null
  q80: number | null
}

/** A value and the period it happened in, e.g. 0.0120 at "Aug W2" */
export interface PeriodValue {
  value: number
  label: string
}

/** Lowest, mean and highest of one series across all periods */
export interface PeriodRangeSummary {
  lowest: PeriodValue
  mean: number
  highest: PeriodValue
}

export interface SimulationPeriod {
  periodIndex: number
  label: string
  date: string
  rainfall: number | null
  evapotranspiration: number | null
  observedDischarge: number | null
  methods: Partial<Record<Methods, SimulationMethodPeriod>>
}

export interface ProjectDetailSimulation {
  simulationUid: string
  name: string
  status: string
  /** Project (or scenario) the simulation belongs to */
  projectUid: string
  /** Set when the simulation ran with calibrated parameters */
  calibrationUid: string | null
  resolution: OutputResolution
  methods: Methods[]
  periods: SimulationPeriod[]
  /** Only methods the API sent FDC values for */
  fdc: Partial<Record<Methods, SimulationFdc>>
  /** Parameters the simulation ran with, null when the API doesn't send them (baseline) */
  parameters: ProjectParameters | null
}

export interface CalibrationParameterChange {
  key: string
  label: string
  unit: string
  previous: string
  calibrated: string
}

export interface CalibrationOverview {
  uid: string
  name: string
  status: string | null
  /** Only the parameters this calibration changed */
  parameterChanges: CalibrationParameterChange[]
}
