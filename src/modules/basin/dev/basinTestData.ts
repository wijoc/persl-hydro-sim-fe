/**
 * Development only: builds a filled-in basin form so the create page can be
 * tested without typing every field by hand.
 * Only import this behind `import.meta.env.DEV`, so it never ships to production.
 */
import type {
  BasinCreateRequest,
  BasinLandUsageRequest,
  BasinSoilTypeRequest,
} from '@/modules/basin/types/api'
import { fetchLandUsageOptions, fetchSoilTypeOptions } from '@/modules/basin/types/api'
import type { Coordinate } from '@/modules/basin/types/basin'

const MAX_TEST_ROWS = 3

/** Pick a few different items at random (an item is never picked twice) */
const pickRandomItems = <T>(items: T[], count: number): T[] => {
  const remaining = [...items]
  const picked: T[] = []
  while (picked.length < count && remaining.length > 0) {
    const randomIndex = Math.floor(Math.random() * remaining.length)
    const removed = remaining.splice(randomIndex, 1)
    picked.push(removed[0] as T)
  }
  return picked
}

/** Random whole-number percentages that always add up to 100 */
const randomPercentages = (count: number): number[] => {
  const percentages: number[] = []
  let remaining = 100
  for (let i = 0; i < count - 1; i++) {
    /** Leave at least 1% for each row that still needs a value */
    const rowsLeft = count - i - 1
    const percentage = 1 + Math.floor(Math.random() * (remaining - rowsLeft))
    percentages.push(percentage)
    remaining = remaining - percentage
  }
  percentages.push(remaining)
  return percentages
}

/** Reuse the downloadable polygon sample instead of keeping a second copy here */
const fetchSamplePolygon = async (): Promise<Coordinate[]> => {
  const response = await fetch(
    `${import.meta.env.BASE_URL}samples/polygon/basin-polygon-sample.json`,
  )
  return response.json()
}

export const createBasinTestData = async (): Promise<BasinCreateRequest> => {
  const soilTypeOptions = await fetchSoilTypeOptions()
  const landUsageOptions = await fetchLandUsageOptions()
  const polygons = await fetchSamplePolygon()

  const pickedSoilTypes = pickRandomItems(soilTypeOptions, MAX_TEST_ROWS)
  const soilTypePercentages = randomPercentages(pickedSoilTypes.length)
  const soilTypes: BasinSoilTypeRequest[] = []
  for (let i = 0; i < pickedSoilTypes.length; i++) {
    soilTypes.push({
      uid: pickedSoilTypes[i]!.uid,
      percentage: soilTypePercentages[i]!,
    })
  }

  const pickedLandUsages = pickRandomItems(landUsageOptions, MAX_TEST_ROWS)
  const landUsagePercentages = randomPercentages(pickedLandUsages.length)
  const landUsages: BasinLandUsageRequest[] = []
  for (let i = 0; i < pickedLandUsages.length; i++) {
    landUsages.push({
      uid: pickedLandUsages[i]!.uid,
      percentage: landUsagePercentages[i]!,
    })
  }

  /** A timestamp keeps test basins apart if the name must be unique */
  const timestamp = new Date().toLocaleString()

  return {
    name: `Test Basin ${timestamp}`,
    description: 'Created with the development "Fill test data" button.',
    country: 'Indonesia',
    region: 'West Java',
    riverName: 'Citarum',
    riverLength: '297',
    centerLatitude: '-7.0',
    centerLongitude: '107.65',
    area: 1771,
    avgElevation: 1200,
    slopePercentage: 12,
    polygons: polygons,
    soilTypes: soilTypes,
    landUsages: landUsages,
    baseParameters: {
      infiltrationCoefficient: 0.35,
      runoffCoefficient: 0.45,
      soilMoistureCapacity: 150,
      baseflowFactor: 0.2,
      exposedSurfaceFactor: 0.3,
      soilHeatFluxDensity: 0,
      shortcutConstant: 0.0023,
      correctionFactor: 1,
      aerodynamicRoughnessMultiplier: 0.12,
      staticBuoyancyConstant: 0.34,
      windSensitivityScalingFactor: 0.54,
      angstromRegressionConstant: 0.25,
      albedo: 0.23,
    },
    status: 'active',
  }
}
