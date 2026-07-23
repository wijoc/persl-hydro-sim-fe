import type { SelectOption } from '@/core/types/api_common'
import type { TableHeader } from '@/core/types/constant'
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
  { text: 'Basin', key: 'basin' },
  { text: 'Method', key: 'method' },
  { text: 'Resolution', key: 'resolution' },
  { text: 'Status', key: 'status' },
  { text: 'Accuracy', key: 'accuracy' },
  { text: 'Peak Discharge', key: 'peakDischarge' },
  { text: 'Last Run', key: 'lastRun' },
  { text: 'Action', key: 'action' },
]
