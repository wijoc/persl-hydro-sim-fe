import type { IconName } from '@/core/icons'
import type { EtSource, InputResolution, NormalizationMode } from '@/core/types/constant'
import type { NormalizedTimeseriesResponse } from '@/modules/dataset/types/api'

export type DatasetStatus =
  | 'normalized'
  | 'draft'
  | 'pending'
  | 'valid'
  | 'invalid'
  | 'normalizing'
  | 'on-queue-normalization'
  | 'normalization-error'

export type DatasetTimeseriesStatus = 'missing' | 'valid' | 'invalid' | 'pending'

export interface MetricStats {
  min: number | null
  max: number | null
  avg: number | null
}

/** One tile in the expanded climate panel */
export interface ClimateItem {
  label: string
  unit: string
  value: string
  /** "min – max" when the file gave both, otherwise empty */
  range: string
}

export interface DatasetTimeSeries {
  uid?: string
  date: string
  rainfallInMm: number | null
  evapotranspirationInMm: number | null

  /** Climate data is only stored for Penman datasets; null for Manual */
  temperature: MetricStats | null
  humidity: MetricStats | null
  windSpeed: MetricStats | null
  pressure: MetricStats | null

  /** Radiation : one of these three is filled, as given in the uploaded file */
  solarRadiation: number | null
  sunlightFraction: number | null
  sunShineHours: number | null

  observedDischargeQ: number | null
  status: string

  /** Optional until the backend returns them; used to pre-fill the edit form */
  periodIndex?: number
  rainyDays?: number
  windSpeedHeight?: number | null
}

export interface DatasetOverview {
  uid: string
  name: string
  etSource: EtSource
  dateRange: {
    start: string
    end: string
  }
  normalizationMode: NormalizationMode
  resolution: InputResolution
  status: DatasetStatus
  basin: {
    uid: string
    name: string
  } | null
  /** Projects that use this dataset; a used dataset can't be deleted */
  projectCount: number
}

export type NormalizedTimeSeries = NormalizedTimeseriesResponse

export interface DatasetDetail {
  uid: string
  name: string
  etSource: EtSource
  dateRange: {
    start: string
    end: string
    year: string
  }
  resolution: InputResolution
  status: DatasetStatus
  basin: {
    uid: string
    name: string
  }
  timeseries: DatasetTimeSeries[]
  normalized: NormalizedTimeSeries | null
}

export interface DatasetStep {
  id: string | number
  icon: IconName
  text: string
  size?: number
  active?: boolean
  completed?: boolean
}

export interface DatasetForm {
  name: string
  /** Basin uid; the basin options use uids as values */
  basin: string | null
  /** A dataset covers whole calendar years : 1 Jan of startYear to 31 Dec of endYear */
  startYear: string
  endYear: string
  resolution: InputResolution
  normalizationMode: NormalizationMode
  etSource: EtSource
  file?: File
}
