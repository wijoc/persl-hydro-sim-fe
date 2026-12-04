import {
  validateForm,
  validateValue,
  validators,
  type ValidationRule,
} from '@/core/utils/validators'
import type { BasinParameters, Coordinate } from '@/modules/basin/types/basin'
import type {
  BasinCreateRequest,
  BasinLandUsageRequest,
  BasinSoilTypeRequest,
} from '@/modules/basin/types/api'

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
  area: [
    validators.required('Area is required'),
    validators.numeric('Area must be a number'),
    validators.greaterThan(0, 'Area must be greater than 0'),
  ],
  avgElevation: [
    validators.required('Average elevation is required'),
    validators.numeric('Average elevation must be a number'),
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

const MIN_POLYGON_POINTS = 3

const coordinateRules = {
  latitude: [validators.required('Latitude is required'), validators.latitude()],
  longitude: [validators.required('Longitude is required'), validators.longitude()],
}

const percentageRules = [
  validators.required('Percentage is required'),
  validators.between(0, 100, 'Percentage must be between 0 and 100'),
]

/**
 * Validates the whole basin form (Create and Edit).
 * Returns one message per field, keyed by its path so each input can show its own error:
 * - "name", "centerLatitude", ...            general fields
 * - "baseParameters.albedo"                  base parameters
 * - "polygons", "polygons.3.latitude"        the list, or one point (0-based index)
 * - "soilTypes.0.uid", "landUsages.1.percentage"
 * Messages for list rows include the row number, so the first error makes sense on its own.
 */
export const validateBasinForm = (form: BasinCreateRequest): Record<string, string> => {
  const errors: Record<string, string> = {}

  const generalValidation = validateForm(form, basinGeneralSchema)
  for (const [key, message] of Object.entries(generalValidation.errors)) {
    if (message) {
      errors[key] = message
    }
  }

  if (form.polygons.length > 0 && form.polygons.length < MIN_POLYGON_POINTS) {
    errors.polygons = `A polygon needs at least ${MIN_POLYGON_POINTS} points`
  }
  for (let i = 0; i < form.polygons.length; i++) {
    const point = form.polygons[i] as Coordinate
    const latitudeError = validateValue(point.latitude, coordinateRules.latitude)
    const longitudeError = validateValue(point.longitude, coordinateRules.longitude)
    if (latitudeError) {
      errors[`polygons.${i}.latitude`] = `Point ${i + 1}: ${latitudeError}`
    }
    if (longitudeError) {
      errors[`polygons.${i}.longitude`] = `Point ${i + 1}: ${longitudeError}`
    }
  }

  for (let i = 0; i < form.soilTypes.length; i++) {
    const soilType = form.soilTypes[i] as BasinSoilTypeRequest
    const uidError = validateValue(soilType.uid, [validators.required('Select a soil type')])
    const percentageError = validateValue(soilType.percentage, percentageRules)
    if (uidError) {
      errors[`soilTypes.${i}.uid`] = `Soil type ${i + 1}: ${uidError}`
    }
    if (percentageError) {
      errors[`soilTypes.${i}.percentage`] = `Soil type ${i + 1}: ${percentageError}`
    }
  }

  for (let i = 0; i < form.landUsages.length; i++) {
    const landUsage = form.landUsages[i] as BasinLandUsageRequest
    const uidError = validateValue(landUsage.uid, [validators.required('Select a land use')])
    const percentageError = validateValue(landUsage.percentage, percentageRules)
    if (uidError) {
      errors[`landUsages.${i}.uid`] = `Land use ${i + 1}: ${uidError}`
    }
    if (percentageError) {
      errors[`landUsages.${i}.percentage`] = `Land use ${i + 1}: ${percentageError}`
    }
  }

  const parametersValidation = validateForm(form.baseParameters, basinParametersSchema)
  for (const [key, message] of Object.entries(parametersValidation.errors)) {
    if (message) {
      errors[`baseParameters.${key}`] = message
    }
  }

  return errors
}
