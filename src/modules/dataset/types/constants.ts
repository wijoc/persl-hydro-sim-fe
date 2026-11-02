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
    value: 'draft',
    label: 'Draft (no data yet)',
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
    label: 'Invalid (rows missing or invalid)',
  },
  {
    value: 'normalizing',
    label: 'Normalizing',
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
  pending: 'secondary',
  valid: 'accent',
  invalid: 'danger',
  normalizing: 'warning',
  'on-queue-normalization': 'secondary',
  'normalization-error': 'danger',
}

export const DATASET_ET_SOURCE_VARIANT_MAP: Record<string, variant> = {
  manual: 'warning',
  penman: 'accent',
}

/** IF the dataset status is in one of these,
 * API rejects request to input-timeseries and upload-timeseries writes with a 409
 *
 * Should not show input row or upload timeseries button*/
export const DATASET_LOCKED_STATUSES: DatasetStatus[] = [
  'on-queue-normalization',
  'normalizing',
  'normalized',
]

export const isDatasetLocked = (status: DatasetStatus | undefined): boolean => {
  if (!status) {
    return false
  }
  return DATASET_LOCKED_STATUSES.includes(status)
}

export const DATASET_LOCKED_MESSAGE =
  'This dataset is being normalized or is already normalized, so its time-series can no longer be changed.'

export const getStatusVariant = (status: string): variant => {
  return DATASET_STATUS_VARIANT_MAP[status.toLowerCase()] || 'secondary'
}

export const getEtSourceVariant = (etSource: string): variant => {
  return DATASET_ET_SOURCE_VARIANT_MAP[etSource.toLowerCase()] || 'secondary'
}
