import type { TableHeader } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'

import type { ProjectStatus } from './project'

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
  { key: 'q80', label: 'Q80', description: '80% exceedance' },
  { key: 'q50', label: 'Q50', description: '50% exceedance' },
  { key: 'q20', label: 'Q20', description: '20% exceedance' },
] as const

export type DependableFlowKey = (typeof DEPENDABLE_FLOW_OPTIONS)[number]['key']
