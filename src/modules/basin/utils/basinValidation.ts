import { validators, type ValidationRule } from '@/core/utils/validators'
import type { BasinParameters } from '@/modules/basin/types/basin'

export const basinGeneralSchema: Record<string, ValidationRule[]> = {
  name: [validators.required('Basin name is required')],
  country: [validators.required('Country is required')],
  region: [validators.required('Region is required')],
  centerLatitude: [
    validators.required('Latitude is required'),
    validators.numeric('Latitude must be a number'),
    validators.latitude('Latitude must be between -90 and 90'),
  ],
  centerLongitude: [
    validators.required('Longitude is required'),
    validators.numeric('Longitude must be a number'),
    validators.longitude('Longitude must be between -180 and 180'),
  ],
  areaM2: [
    validators.required('Area is required'),
    validators.numeric('Area must be a number'),
    validators.greaterThan(0, 'Area must be greater than 0'),
  ],
  area: [
    validators.required('Area is required'),
    validators.numeric('Area must be a number'),
    validators.greaterThan(0, 'Area must be greater than 0'),
  ],
  avgElevation: [
    validators.required('Average elevation is required'),
    validators.numeric('Average elevation must be a number'),
  ],
  slopePercent: [
    validators.required('Slope percentage is required'),
    validators.numeric('Slope percentage must be a number'),
    validators.between(0, 100, 'Slope percentage must be between 0 and 100'),
  ],
  slopePercentage: [
    validators.required('Slope percentage is required'),
    validators.numeric('Slope percentage must be a number'),
    validators.between(0, 100, 'Slope percentage must be between 0 and 100'),
  ],
  polygons: [validators.arrayNotEmpty('At least one boundary polygon coordinate is required')],
  soilTypes: [validators.arrayNotEmpty('At least one soil type is required')],
  landUsages: [validators.arrayNotEmpty('At least one land usage is required')],
}

export const basinParametersSchema: Record<keyof BasinParameters, ValidationRule[]> = {
  infiltrationCoefficient: [
    validators.required('Infiltration coefficient is required'),
    validators.min(0, 'Must be greater than or equal to 0'),
  ],
  runoffCoefficient: [
    validators.required('Runoff coefficient is required'),
    validators.between(0, 1, 'Must be between 0 and 1'),
  ],
  soilMoistureCapacity: [
    validators.required('Soil moisture capacity is required'),
    validators.min(0, 'Must be greater than or equal to 0'),
  ],
  baseflowFactor: [
    validators.required('Baseflow factor is required'),
    validators.min(0, 'Must be greater than or equal to 0'),
  ],
  exposedSurfaceFactor: [
    validators.required('Exposed surface factor is required'),
    validators.between(0, 1, 'Must be between 0 and 1'),
  ],
  soilHeatFluxDensity: [
    validators.required('Soil heat flux density is required'),
    validators.numeric('Must be a valid number'),
  ],
  shortcutConstant: [
    validators.required('Shortcut constant is required'),
    validators.numeric('Must be a valid number'),
  ],
  correctionFactor: [
    validators.required('Correction factor is required'),
    validators.numeric('Must be a valid number'),
  ],
  aerodynamicRoughnessMultiplier: [
    validators.required('Aerodynamic roughness multiplier is required'),
    validators.min(0, 'Must be greater than or equal to 0'),
  ],
  staticBuoyancyConstant: [
    validators.required('Static buoyancy constant is required'),
    validators.numeric('Must be a valid number'),
  ],
  windSensitivityScalingFactor: [
    validators.required('Wind sensitivity scaling factor is required'),
    validators.min(0, 'Must be greater than or equal to 0'),
  ],
  angstromRegressionConstant: [
    validators.required('Angstrom regression constant is required'),
    validators.numeric('Must be a valid number'),
  ],
  albedo: [
    validators.required('Albedo is required'),
    validators.between(0, 1, 'Albedo must be between 0 and 1'),
  ],
}
