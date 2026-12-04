import type { TableHeader, variant } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'

import type { DatasetForm, DatasetStatus, DatasetTimeseriesStatus } from './dataset'
import type { InputResolution } from '@/core/types/constant'

export const DATASET_STATUS_OPTIONS: SelectOption<DatasetStatus>[] = [
  {
    value: 'normalized',
    label: 'Ready to use',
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
  {
    value: 'normalization-error',
    label: 'Normalization Error',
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

/** Related values share a column to keep the table readable :
 * - Dataset : name, with the basin under it
 * - Processing : ET source and normalization mode, each on its own labelled line
 *   (both can be "manual", so a label is needed to tell them apart)
 * Every column has a share of the width, so the name doesn't take all the space left over */
export const DATASET_TABLE_HEADERS: TableHeader[] = [
  { text: 'Dataset', key: 'name', width: '21%' },
  { text: 'Status', key: 'status', width: '14%' },
  { text: 'Time Period', key: 'timePeriod', width: '16%' },
  { text: 'Resolution', key: 'resolution', width: '10%' },
  { text: 'Processing', key: 'processing', width: '20%' },
  { text: 'Action', key: 'action', width: '19%' },
]

export const DATASET_RESOLUTION_OPTIONS: SelectOption<InputResolution>[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'biweekly', label: 'Biweekly' },
  { value: 'monthly', label: 'Monthly' },
]

export const DATASET_STATUS_VARIANT_MAP: Record<string, variant> = {
  normalized: 'success',
  draft: 'secondary',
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

/** Validate checks the rows : draft / invalid datasets only */
export const canValidateDataset = (status: DatasetStatus | undefined): boolean => {
  return status === 'draft' || status === 'invalid'
}

/** Normalize starts the background normalization : valid datasets only */
export const canNormalizeDataset = (status: DatasetStatus | undefined): boolean => {
  return status === 'valid'
}

/** Why a dataset can't be deleted, or '' when it can.
 * Same rules as the API, which answers these cases with a 409 :
 * - normalization is queued or running
 * - the dataset is used by at least one project */
export const getDatasetDeleteBlockedReason = (dataset: {
  status: DatasetStatus
  projectCount: number
}): string => {
  if (dataset.status === 'on-queue-normalization' || dataset.status === 'normalizing') {
    return 'This dataset is being normalized, so it can only be deleted after normalization finishes.'
  }
  if (dataset.projectCount > 0) {
    return `This dataset is used by ${formatProjectCount(dataset.projectCount)}, so it cannot be deleted.`
  }
  return ''
}

/** e.g. "1 project", "3 projects" */
export const formatProjectCount = (count: number): string => {
  if (count === 1) {
    return '1 project'
  }
  return `${count} projects`
}

/** A field of the dataset form that the edit page can change */
export type DatasetEditableField = Exclude<keyof DatasetForm, 'file'>

const ALL_DATASET_FIELDS: DatasetEditableField[] = [
  'name',
  'basin',
  'startYear',
  'endYear',
  'resolution',
  'normalizationMode',
  'etSource',
]

/** Edit rules (from the API) :
 * - draft : all fields, stays draft
 * - invalid / normalization-error : name, basin, normalization mode.
 *   Changing the basin or the mode moves it back to draft
 * - valid : name only, stays valid
 * - on-queue-normalization / normalizing / normalized : nothing, the API returns a 409
 * Any other status (e.g. pending) isn't in the rules, so nothing is editable */
export const getDatasetEditableFields = (
  status: DatasetStatus | undefined,
): DatasetEditableField[] => {
  if (status === 'draft') {
    return ALL_DATASET_FIELDS
  }
  if (status === 'invalid' || status === 'normalization-error') {
    return ['name', 'basin', 'normalizationMode']
  }
  if (status === 'valid') {
    return ['name']
  }
  return []
}

export const canEditDataset = (status: DatasetStatus | undefined): boolean => {
  return getDatasetEditableFields(status).length > 0
}

export const DATASET_EDIT_BLOCKED_MESSAGE =
  'This dataset is being normalized or is already normalized, so it can no longer be edited. Duplicate it to make changes.'

export const DATASET_LOCKED_MESSAGE =
  'This dataset is being normalized or is already normalized, so its time-series can no longer be changed.'

export const getStatusVariant = (status: string): variant => {
  return DATASET_STATUS_VARIANT_MAP[status.toLowerCase()] || 'secondary'
}

export const getEtSourceVariant = (etSource: string): variant => {
  return DATASET_ET_SOURCE_VARIANT_MAP[etSource.toLowerCase()] || 'secondary'
}

/** Automatic : a valid dataset is queued for normalization right after validation.
 * Manual : it stays valid until someone clicks Normalize */
export const DATASET_NORMALIZATION_MODE_VARIANT_MAP: Record<string, variant> = {
  automatic: 'accent',
  manual: 'secondary',
}

export const getNormalizationModeVariant = (mode: string): variant => {
  return DATASET_NORMALIZATION_MODE_VARIANT_MAP[mode.toLowerCase()] || 'secondary'
}
