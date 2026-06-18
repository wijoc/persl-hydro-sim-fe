export interface Coordinate {
  longitude: number
  latitude: number
}

export type BasinStatus = 'active' | 'inactive' | 'draft'

export interface BasinSoilType {
  soilType: string
  percentage: number
}

export interface LandUsage {
  name: string
  percentage: number
}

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
  polygons: Coordinate[]
  baseParameters: BasinBaseParameters
  soilTypes: BasinSoilType[]
  landUsages: LandUsage[]
  status: BasinStatus
}
