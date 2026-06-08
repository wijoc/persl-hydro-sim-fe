export interface Coordinate {
  longitude: number
  latitude: number
}

export type BasinStatus = 'active' | 'inactive' | 'draft'

export type SoilType =
  | 'clay'
  | 'sandy'
  | 'loam'
  | 'silt'
  | 'peat'
  | 'chalk'
  | 'laterite'
  | 'alluvial'

export interface BasinBaseParameters {
  infiltrationCoefficient: number
  runoffCoefficient: number
  soilMoistureCapacity: number
  baseflowFactor: number
  exposedSurfaceFactor: number
}

export interface BasinForm {
  name: string
  description: string
  country: string
  region: string
  river: string
  centerLatitude: number | ''
  centerLongitude: number | ''
  areaM2: number | ''
  avgElevation: number | ''
  slopePercent: number | ''
  soilType: SoilType | ''
  polygons: Coordinate[]
  baseParameters: BasinBaseParameters
  status: BasinStatus
}
