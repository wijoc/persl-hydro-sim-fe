import type { TableHeader } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'

import type { DatasetStatus } from './dataset'
import type { InputResolution } from '@/core/types/constant'

export const DATASET_STATUS_OPTIONS: SelectOption<DatasetStatus>[] = [
  {
    value: 'normalized',
    label: 'Ready to use',
  },
  {
    value: 'validating',
    label: 'Validating',
  },
  {
    value: 'draft',
    label: 'Draft',
  },
  {
    value: 'pending',
    label: 'Pending / Ready to queue',
  },
  {
    value: 'valid',
    label: 'Valid',
  },
  {
    value: 'invalid',
    label: 'Invalid',
  },
  {
    value: 'normalizing',
    label: 'Normalizing',
  },
  {
    value: 'on-queue-validation',
    label: 'On Queue Validation',
  },
  {
    value: 'on-queue-normalization',
    label: 'On Queue Normalization',
  },
]

export const DATASET_TABLE_HEADERS: TableHeader[] = [
  { text: 'Dataset Name', key: 'name' },
  { text: 'Basin', key: 'basin' },
  { text: 'ET Source', key: 'etSource' },
  { text: 'Time Period', key: 'timePeriod' },
  { text: 'Input Resolution', key: 'resolution' },
  { text: 'Status', key: 'status' },
  { text: 'Action', key: 'action' },
]

export const DATASET_RESOLUTION_OPTIONS: SelectOption<InputResolution>[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'biweekly', label: 'Biweekly' },
  { value: 'monthly', label: 'Monthly' },
]
