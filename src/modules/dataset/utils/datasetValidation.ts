import { validateForm, validators, type ValidationRule } from '@/core/utils/validators'
import type { DatasetForm } from '@/modules/dataset/types/dataset'

export type DatasetFormErrors = Partial<Record<keyof DatasetForm, string>>

/** Allowed range for the dataset years */
export const DATASET_MIN_YEAR = 1900
export const DATASET_MAX_YEAR = new Date().getFullYear()

/** Max years of data in a dataset, counting both the start and the end year */
export const DATASET_MAX_YEAR_SPAN = 10

const generalSchema: Partial<Record<keyof DatasetForm, ValidationRule[]>> = {
  name: [validators.required('Name is required')],
  basin: [validators.required('Basin is required')],
  resolution: [validators.required('Resolution is required')],
  startYear: [validators.required('Start year is required')],
  endYear: [validators.required('End year is required')],
}

const configurationSchema: Partial<Record<keyof DatasetForm, ValidationRule[]>> = {
  etSource: [validators.required('ET Source is required')],
  normalizationMode: [validators.required('Normalization Mode is required')],
}

/** Name, basin, resolution and the year range. Returns an empty object when valid */
export const validateDatasetGeneral = (form: DatasetForm): DatasetFormErrors => {
  const { isValid, errors } = validateForm(form, generalSchema)
  if (!isValid) {
    return errors
  }

  const startYear = Number(form.startYear)
  const endYear = Number(form.endYear)
  if (startYear < DATASET_MIN_YEAR || startYear > DATASET_MAX_YEAR) {
    return { startYear: `Pick a year between ${DATASET_MIN_YEAR} and ${DATASET_MAX_YEAR}` }
  }
  if (endYear < startYear) {
    return { endYear: 'End year cannot be before start year' }
  }
  if (endYear - startYear + 1 > DATASET_MAX_YEAR_SPAN) {
    return { endYear: `A dataset can cover at most ${DATASET_MAX_YEAR_SPAN} years` }
  }
  return {}
}

/** ET source and normalization mode. Returns an empty object when valid */
export const validateDatasetConfiguration = (form: DatasetForm): DatasetFormErrors => {
  const { errors } = validateForm(form, configurationSchema)
  return errors
}
