import type { TableHeader, variant } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'
import type { Methods } from '@/core/types/constant'
import type { RegressionMetricKey } from './api'

import type { ProjectParameters, ProjectStatus } from './project'

export type { TableHeader }

export const PROJECT_STATUS_OPTIONS: SelectOption<ProjectStatus>[] = [
  {
    value: 'draft',
    label: 'Draft',
  },
  {
    value: 'waiting_dataset',
    label: 'Waiting Dataset',
  },
  {
    value: 'ready',
    label: 'Ready',
  },
  {
    value: 'running',
    label: 'Running',
  },
  {
    value: 'completed',
    label: 'Completed',
  },
  {
    value: 'failed',
    label: 'Failed',
  },
  {
    value: 'archived',
    label: 'archived',
  },
]

/** Statuses where the project can still be edited. A ready, running, completed or archived
 * project is locked so its settings keep matching the simulations already made from it */
export const EDITABLE_PROJECT_STATUSES: ProjectStatus[] = ['draft', 'waiting_dataset', 'failed']

export const isProjectEditable = (status: string | null | undefined): boolean => {
  return EDITABLE_PROJECT_STATUSES.includes(status as ProjectStatus)
}

/** Run Simulation is only for the baseline,
 * only for project with status ready, have dataset, anbd no baseline simulation yet.
 * Else, the button is hidden */
export const canRunProjectSimulation = (
  project: { status?: string | null; dataset?: unknown } | null | undefined,
  simulationCount: number,
): boolean => {
  if (!project || !project.dataset) return false
  if (simulationCount > 0) return false
  return project.status === 'ready'
}

/** Calibration can only created once the project's baseline simulation is completed */
export const canCreateCalibration = (status: string | null | undefined): boolean => {
  return status === 'completed'
}

export const CALIBRATION_NOT_ALLOWED_MESSAGE =
  'Calibration is available once the project simulation is completed'

export const PROJECT_TABLE_HEADERS: TableHeader[] = [
  { text: 'Project Name', key: 'name' },
  { text: 'Parent Project', key: 'parent' },
  { text: 'Basin', key: 'basin' },
  { text: 'Dataset', key: 'dataset' },
  { text: 'Simulation Method', key: 'method' },
  { text: 'Output Resolution', key: 'resolution' },
  { text: 'Status', key: 'status' },
  { text: 'Last Run', key: 'lastSimulationRun' },
  { text: 'Next Scheduled Run', key: 'nextSimulationSchedule' },
  { text: 'Action', key: 'action' },
]

export const SIMULATION_TABLE_HEADERS: TableHeader[] = [
  { text: 'Simulation Name', key: 'name', headerClass: 'font-normal' },
  { text: 'Type', key: 'type', headerClass: 'font-normal', class: '', width: '7rem' },
  {
    text: 'Calibration',
    key: 'calibration',
    headerClass: 'font-normal',
    class: '',
    width: '8rem',
  },
  { text: 'Method', key: 'method', headerClass: 'font-normal' },
  {
    text: 'Status',
    key: 'status',
    headerClass: 'font-normal',
    class: 'text-center',
    width: '8rem',
  },
  { text: 'Dataset', key: 'dataset', headerClass: 'font-normal' },
  { text: 'NSE', key: 'nse', headerClass: 'font-normal', class: '', width: '5rem' },
  { text: 'RMSE', key: 'rmse', headerClass: 'font-normal', class: '', width: '5rem' },
  { text: 'Created At', key: 'createdAt', headerClass: 'font-normal', width: '10rem' },
  {
    text: 'Action',
    key: 'action',
    headerClass: 'font-normal',
    class: 'text-center',
    width: '5rem',
  },
]

export const CALIBRATION_HISTORY_TABLE_HEADERS: TableHeader[] = [
  { text: 'Name', key: 'name', width: '14rem' },
  { text: 'Parameter Change', key: 'parameterChanges' },
  { text: 'Status', key: 'status', class: 'text-center', width: '8rem' },
]

/** Display decimals per regression metric, same precision as the rest of the app
 * (NSE and R² 3, RMSE in m³/s 4, PBIAS in % 1) */
export const REGRESSION_METRIC_DECIMALS: Record<RegressionMetricKey, number> = {
  nse: 3,
  rmse: 4,
  pbias: 1,
  coefficientOfDetermination: 3,
}

/** Metric columns of the Project Structure table */
export const STRUCTURE_METRIC_KEYS: RegressionMetricKey[] = [
  'nse',
  'rmse',
  'pbias',
  'coefficientOfDetermination',
]

export const STRUCTURE_TABLE_HEADERS = [
  { text: 'NAME', key: 'name', headerClass: 'font-normal text-xs text-gray-500' },
  { text: 'TYPE', key: 'type', headerClass: 'font-normal text-xs text-gray-500', width: '8rem' },
  {
    text: 'STATUS',
    key: 'status',
    headerClass: 'font-normal text-xs text-gray-500',
    width: '10rem',
  },
  { text: 'METHOD', key: 'method', headerClass: 'font-normal text-xs text-gray-500' },
  { text: 'NSE', key: 'nse', headerClass: 'font-normal text-xs text-gray-500', width: '6rem' },
  { text: 'RMSE', key: 'rmse', headerClass: 'font-normal text-xs text-gray-500', width: '6rem' },
  {
    text: 'PBIAS',
    key: 'pbias',
    headerClass: 'font-normal text-xs text-gray-500',
    class: '',
    width: '6rem',
  },
  {
    text: 'R-square',
    key: 'coefficientOfDetermination',
    headerClass: 'font-normal text-xs text-gray-500',
    class: '',
    width: '6rem',
  },
  { text: 'DATE', key: 'date', headerClass: 'font-normal text-xs text-gray-500', width: '10rem' },
  { text: '', key: 'action', headerClass: 'font-normal', width: '4rem' },
]

/** Units of the project simulation result, fixed by the backend calculation */
export const SIMULATION_RESULT_UNITS = {
  rainfall: 'mm/period',
  evapotranspiration: 'mm/period',
  observedDischarge: 'm³/s',
  totalDischarge: 'mm/period',
  totalRunOff: 'm³/s',
  dependableFlow: 'm³/s',
} as const

/** Flow exceedance probabilities returned per period (Q80 is the dependable flow standard) */
export const DEPENDABLE_FLOW_OPTIONS = [
  // `name` is the plain-language term shown next to the Q code
  {
    key: 'q80',
    label: 'Q80',
    name: 'Dependable Flow',
    description: 'Flow available 80% of the time',
  },
  { key: 'q50', label: 'Q50', name: 'Median Flow', description: 'Flow available 50% of the time' },
  { key: 'q20', label: 'Q20', name: 'High Flow', description: 'Flow available 20% of the time' },
] as const

export type DependableFlowKey = (typeof DEPENDABLE_FLOW_OPTIONS)[number]['key']

export type ProjectParameterGroup = 'catchment' | 'fj-mock'

export interface ProjectParameterField {
  key: keyof ProjectParameters
  label: string
  group: ProjectParameterGroup
  placeholder: string
  /** Lowest allowed value, no limit when omitted */
  min?: number
  /** true: value must be greater than `min`, not equal to it */
  minExclusive?: boolean
  /** Highest allowed value, no limit when omitted */
  max?: number
  /** Most decimal places the API accepts, 4 when omitted */
  decimals?: number
  /** Empty for unitless coefficients */
  unit: string
  /** Extra explanation shown under the input */
  hint?: string
  /** What the parameter means, shown as a tooltip on read-only views */
  description?: string
}

/** Parameter sections, same as Create Project step 4 (calibration form, simulation parameters).
 * `method`: only shown when the project uses it, null is always shown */
export const PROJECT_PARAMETER_GROUPS: {
  key: ProjectParameterGroup
  title: string
  method: Methods | null
}[] = [
  { key: 'catchment', title: 'Catchment Parameters', method: null },
  { key: 'fj-mock', title: 'FJ Mock Extra Parameters', method: 'fj-mock' },
]

/** Every parameter a calibration accepts (CalibrationCreateRequest).
 * Labels and order follow Create Project step 4, limits follow the API validation */
export const PROJECT_PARAMETER_FIELDS: ProjectParameterField[] = [
  {
    key: 'infiltrationCoefficient',
    label: 'Infiltration Coefficient',
    group: 'catchment',
    placeholder: 'e.g. 0.1',
    min: 0,
    max: 1,
    unit: '',
    description:
      'Share of the water surplus that infiltrates into the soil instead of running off.',
  },
  {
    key: 'runoffCoefficient',
    label: 'Runoff Coefficient',
    group: 'catchment',
    placeholder: 'e.g. 0.1',
    min: 0,
    max: 1,
    unit: '',
    description: 'Share of rainfall that becomes direct surface runoff.',
  },
  {
    key: 'soilMoistureCapacity',
    label: 'Soil Moisture Capacity',
    group: 'catchment',
    placeholder: 'e.g. 0.1',
    min: 0,
    minExclusive: true,
    decimals: 2,
    unit: 'mm',
    description: 'Maximum amount of water the soil can hold; any excess becomes water surplus.',
  },
  {
    key: 'baseflowFactor',
    label: 'Baseflow Factor',
    group: 'catchment',
    placeholder: 'e.g. 0.1',
    min: 0,
    max: 1,
    unit: '',
    description: 'How quickly groundwater storage drains into the river as baseflow.',
  },
  {
    key: 'exposedSurfaceFactor',
    label: 'Exposed Surface Factor',
    group: 'catchment',
    placeholder: 'e.g. 0.1',
    min: 0,
    max: 1,
    unit: '',
    description:
      'Share of the basin surface not covered by vegetation, used to limit evapotranspiration.',
  },
  {
    key: 'soilHeatFluxDensity',
    label: 'Soil Heat Flux Density',
    group: 'catchment',
    placeholder: 'e.g. 0.1',
    unit: '',
    description:
      'Heat flowing into the soil (G) in the evapotranspiration equation; usually close to 0 for daily steps.',
  },
  {
    key: 'shortcutConstant',
    label: 'Shortcut Constant',
    group: 'catchment',
    placeholder: 'e.g. 0.000665',
    min: 0,
    /** Typical values are tiny, e.g. 0.000665 */
    decimals: 6,
    unit: '',
    description: 'Empirical constant used in the evapotranspiration calculation.',
  },
  {
    key: 'correctionFactor',
    label: 'Correction Factor',
    group: 'catchment',
    placeholder: 'e.g. 1.0',
    min: 0,
    unit: '',
    description:
      'Adjustment applied to the calculated evapotranspiration for local weather conditions.',
  },
  {
    key: 'aerodynamicRoughnessMultiplier',
    label: 'Aerodynamic Roughness Multiplier',
    group: 'catchment',
    placeholder: 'e.g. 1.0',
    min: 0,
    unit: '',
    description: 'Scales the aerodynamic (wind) term of the evapotranspiration equation.',
  },
  {
    key: 'staticBuoyancyConstant',
    label: 'Static Buoyancy Constant',
    group: 'catchment',
    placeholder: 'e.g. 1.0',
    min: 0,
    unit: '',
    description: 'Empirical constant for atmospheric stability in the aerodynamic term.',
  },
  {
    key: 'windSensitivityScalingFactor',
    label: 'Wind Sensitivity Scaling Factor',
    group: 'catchment',
    placeholder: 'e.g. 1.0',
    min: 0,
    unit: '',
    description: 'Scales how strongly wind speed affects evapotranspiration.',
  },
  {
    key: 'angstromRegressionConstant',
    label: 'Angstrom Regression Constant',
    group: 'catchment',
    placeholder: 'e.g. 0.25',
    min: 0,
    max: 1,
    unit: '',
    description:
      'Angstrom coefficient relating sunshine duration to the solar radiation reaching the surface.',
  },
  {
    key: 'albedo',
    label: 'Albedo',
    group: 'catchment',
    placeholder: 'e.g. 0.23',
    min: 0,
    max: 1,
    unit: '',
    description: 'Fraction of solar radiation reflected by the surface (about 0.23 for grass).',
  },
  {
    key: 'initialSoilMoisture',
    label: 'Initial Soil Moisture',
    group: 'fj-mock',
    placeholder: 'e.g. 0.1',
    min: 0,
    unit: '',
  },
  {
    key: 'initialGroundwaterStorage',
    label: 'Initial Groundwater Storage',
    group: 'fj-mock',
    placeholder: 'e.g. 0.1',
    min: 0,
    unit: '',
  },
]

/** Badge colour for a project status */
export const getProjectStatusVariant = (status: string): variant => {
  const statusMap: Record<string, variant> = {
    active: 'success',
    ready: 'success',
    completed: 'success',
    draft: 'secondary',
    waiting_dataset: 'warning',
    running: 'info',
    failed: 'danger',
  }
  return statusMap[status] || 'secondary'
}

/** All project parameters can be overridden in a calibration run */
export type CalibrationParameters = ProjectParameters
