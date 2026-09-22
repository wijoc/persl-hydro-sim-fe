export type OutputResolution = 'biweekly' | 'monthly'

export type InputResolution = 'daily' | 'biweekly' | 'monthly'

export type Methods = 'fj-mock' | 'nreca'

export type EtSource = 'penman-mod' | 'penman-montith' | 'manual'

export type NormalizationMode = 'manual' | 'automatic'

export const ET_SOURCE = {
  PENMAN_MOD: 'penman-mod',
  PENMAN_MONTITH: 'penman-montith',
  MANUAL: 'manual',
} as const

export const NORMALIZATION_MODE = {
  MANUAL: 'manual',
  AUTOMATIC: 'automatic',
} as const
