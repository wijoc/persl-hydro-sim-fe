import type { EtSource, InputResolution, NormalizationMode } from '@/core/types/constant'
import type { NormalizedTimeseriesResponse } from '@/modules/dataset/types/api'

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

export type DatasetTimeseriesStatus = 'missing' | 'valid' | 'invalid' | 'pending'

export interface MetricStats {
  min: number | null
  max: number | null
  avg: number | null
}

export interface DatasetTimeSeries {
  uid: string
  date: string
  rainfallInMm: number | null
  evapotranspirationInMm: number | null
  humidity: MetricStats | null
  windspeed: MetricStats | null
  pressure: MetricStats | null
  solarRadiation: MetricStats | null
  sunlightFraction: MetricStats | null
  sunshineHours: MetricStats | null
  observedDischargeQ: number | null
  status: string
}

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
