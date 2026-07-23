export type BasinStatus = 'active' | 'inactive' | 'draft'

export interface Coordinate {
  longitude: number
  latitude: number
}

export interface SoilType {
  soilType: string
  percentage: number
}

export interface LandUsage {
  name: string
  percentage: number
}

export interface BasinParameters {
  infiltrationCoefficient: number
  runoffCoefficient: number
  soilMoistureCapacity: number
  baseflowFactor: number
  exposedSurfaceFactor: number
  soilHeatFluxDensity: number
  shortcutConstant: number
  correctionFactor: number
  aerodynamicRoughnessMultiplier: number
  staticBuoyancyConstant: number
  windSensitivityScalingFactor: number
  angstromRegressionConstant: number
  albedo: number
}

export interface BasinOverview {
  uid: string
  name: string
  area: string
  location: string
  // avgRainfall: string
  project: string
  status: string
  lastUpdated: string
}

export interface BasinDetail {
  uid: string
  name: string
  description: string
  country: string
  region: string
  area: number
  river: string
  riverLength: number
  averageElevation: number
  slopePercentage: number
  status: string
  createdAt: string
  lastUpdatedAt?: string | null
  parameters: BasinParameters
  landUseDistributions: [SoilType]
  centerCoordinate: {
    centerLatitude: string
    centerLongitude: string
  }
  polygons: [Coordinate]
}

export interface SoilTypeOption {
  uid: string
  name: string
}

export interface LandUsageOption {
  uid: string
  name: string
}
