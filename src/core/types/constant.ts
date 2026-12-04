export type OutputResolution = 'biweekly' | 'monthly'

export type InputResolution = 'daily' | 'biweekly' | 'monthly'

export type Methods = 'fj-mock' | 'nreca'

export const METHOD_LABELS: Record<Methods, string> = {
  'fj-mock': 'FJ Mock',
  nreca: 'NRECA',
}

/** True when the API value is one of the methods this app knows */
export const isMethod = (method: string): method is Methods => method in METHOD_LABELS

/**
 * Decimals for discharge in m³/s, the precision the API returns.
 * Display precision used across the app:
 *  - discharge, dependable flow, diffs (m³/s)  : 4, this constant
 *  - total discharge and other values          : 2, formatNumber default
 *  - rainfall, evapotranspiration (mm/period)  : 1
 *  - percentages (deviation, PBIAS)            : 1
 *  - regression metrics (NSE, R²)              : 3
 */
export const DISCHARGE_DECIMALS = 4

/** Display names of methods, e.g. "FJ Mock, NRECA"; unknown values are shown as they are */
export const formatMethods = (methods: readonly string[] = [], separator = ', '): string =>
  methods.map((method) => METHOD_LABELS[method as Methods] ?? method).join(separator)

/** Chart color per method, shared by project detail and comparison charts */
export const METHOD_COLORS: Record<Methods, string> = {
  'fj-mock': '#009689',
  nreca: '#d97706',
}

export type EtSource = 'penman-mod' | 'penman-montheit' | 'manual'

export type NormalizationMode = 'manual' | 'automatic'

/** IMPORTANT NOTE :
 * Spelling must match the backend ETSource enum */
export const ET_SOURCE = {
  PENMAN_MOD: 'penman-mod',
  PENMAN_MONTITH: 'penman-montheit',
  MANUAL: 'manual',
} as const

export const NORMALIZATION_MODE = {
  MANUAL: 'manual',
  AUTOMATIC: 'automatic',
} as const
