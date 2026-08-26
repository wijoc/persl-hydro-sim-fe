import type { EtSource, InputResolution, NormalizationMode } from '@/core/types/constant'


export type DatasetStatus =
  | 'normalized'
  | 'validating'
  | 'draft'
  | 'pending'
  | 'valid'
  | 'invalid'
  | 'normalizing'
  | 'on-queue-validation'
  | 'on-queue-normalization'

export interface DatasetOverview {
  uid: string
  name: string
  etSource: EtSource
  dateRange: {
    start: string
    end: string
  }
  resolution: InputResolution
  status: DatasetStatus
  basin: {
    uid: string
    name: string
  } | null
}

export interface DatasetStep {
  id: string | number
  icon: string
  text: string
  size?: number
  active?: boolean
  completed?: boolean
}

export interface DatasetForm {
  name: string
  basin: number | null
  startDate: string
  endDate: string
  resolution: InputResolution
  normalizationMode: NormalizationMode
  etSource: EtSource
  file?: File
}
