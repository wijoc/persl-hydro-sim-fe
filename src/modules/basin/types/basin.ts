export type BasinStatus = 'active' | 'inactive' | 'draft'

/** Used everywhere on the frontend and sent as JSON numbers;
 * the API converts them to Decimal (rounded to 6 places, ~0.11 m) */
export interface Coordinate {
  longitude: number
  latitude: number
}

export interface SoilType {
  uid?: string
  name: string
  percentage: number
}

export interface LandUsage {
  uid?: string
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
  landUseDistributions: LandUsage[]
  soilTypeDistributions: SoilType[]
  centerCoordinate: {
    centerLatitude: string
    centerLongitude: string
  }
  polygons: Coordinate[]
}

export interface SoilTypeOption {
  uid: string
  name: string
}

export interface LandUsageOption {
  uid: string
  name: string
}
