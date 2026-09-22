import type { TableHeader, variant } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'

import type { DatasetStatus, DatasetTimeseriesStatus } from './dataset'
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

export const DATASET_TIMESERIES_STATUS_OPTIONS: SelectOption<DatasetTimeseriesStatus>[] = [
  {
    value: 'missing',
    label: 'Missing',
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
    value: 'pending',
    label: 'Pending',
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

export const DATASET_STATUS_VARIANT_MAP: Record<string, variant> = {
  normalized: 'success',
  validating: 'secondary',
  pending: 'secondary',
  valid: 'accent',
  invalid: 'danger',
  normalizing: 'warning',
  'on-queue-validation': 'secondary',
  'on-queue-normalization': 'secondary',
  'validation-error': 'danger',
  'normalization-error': 'danger',
}

export const DATASET_ET_SOURCE_VARIANT_MAP: Record<string, variant> = {
  manual: 'warning',
  penman: 'accent',
}

export const getStatusVariant = (status: string): variant => {
  return DATASET_STATUS_VARIANT_MAP[status.toLowerCase()] || 'secondary'
}

export const getEtSourceVariant = (etSource: string): variant => {
  return DATASET_ET_SOURCE_VARIANT_MAP[etSource.toLowerCase()] || 'secondary'
}
