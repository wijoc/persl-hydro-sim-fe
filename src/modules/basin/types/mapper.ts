import type { BasinOverview, BasinDetail } from '@/modules/basin/types/basin'
import type { BasinOverviewResponse, BasinDetailResponse } from '@/modules/basin/types/api'
import { formatAreaKm2 } from '@/modules/basin/utils/basinArea'

export const mapToBasinOverview = (data: BasinOverviewResponse[] = []): BasinOverview[] => {
  if (!Array.isArray(data)) return []
  return data.map((item) => ({
    uid: item.uid,
    name: item.name,
    area: formatAreaKm2(item.area),
    location: item.region + ', ' + item.country || '-',
    // avgRainfall: 'N/A',
    project: item.projectCount ? item.projectCount.toString() : '0',
    status: item.status || '-',
    lastUpdated: item.lastUpdatedAt || '-',
  }))
}

export const mapToBasinDetail = (data: BasinDetailResponse): BasinDetail => {
  return {
    uid: data.uid,
    name: data.name,
    description: data.description,
    country: data.country,
    region: data.region,
    area: data.area,
    river: data.riverName,
    riverLength: data.riverLength,
    status: data.status,
    averageElevation: data.avgElevation,
    slopePercentage: data.slopePercentage,
    createdAt: data.createdAt,
    lastUpdatedAt: data.lastUpdatedAt || '-',
    parameters: {
      infiltrationCoefficient: data.parameters?.infiltrationCoefficient || 0,
      runoffCoefficient: data.parameters?.runoffCoefficient || 0,
      soilMoistureCapacity: data.parameters?.soilMoistureCapacity || 0,
      baseflowFactor: data.parameters?.baseflowFactor || 0,
      exposedSurfaceFactor: data.parameters?.exposedSurfaceFactor || 0,
      soilHeatFluxDensity: data.parameters?.soilHeatFluxDensity || 0,
      shortcutConstant: data.parameters?.shortcutConstant || 0,
      correctionFactor: data.parameters?.correctionFactor || 0,
      aerodynamicRoughnessMultiplier: data.parameters?.aerodynamicRoughnessMultiplier || 0,
      staticBuoyancyConstant: data.parameters?.staticBuoyancyConstant || 0,
      windSensitivityScalingFactor: data.parameters?.windSensitivityScalingFactor || 0,
      angstromRegressionConstant: data.parameters?.angstromRegressionConstant || 0,
      albedo: data.parameters?.albedo || 0,
    },
    landUseDistributions: data.landUsages || [],
    soilTypeDistributions: data.soilTypes || [],
    centerCoordinate: {
      centerLatitude: data.centerCoordinate?.centerLatitude?.toString() || '-',
      centerLongitude: data.centerCoordinate?.centerLongitude?.toString() || '-',
    },
    polygons: data.polygons || [],
  }
}
