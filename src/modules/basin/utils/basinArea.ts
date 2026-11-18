import { formatLocaleNumber, toNumber } from '@/core/utils/number'

const M2_PER_KM2 = 1_000_000

/**
 * m² (API) to km² (what the user sees in the form)
 *
 * Dividing a whole number of m² by 1,000,000 and turning it into a string gives
 * the exact decimal back (27516000 -> "27.516"), so it is safe to show in the input
 */
export const m2ToKm2 = (m2: number): number => m2 / M2_PER_KM2

/**
 * km² typed by the user to m² for the API, rounded to a whole m²
 *
 * JavaScript numbers can't store most decimals exactly, so the multiplication can
 * land just off the real value (1.005 * 1,000,000 = 1004999.9999999999).
 * Rounding removes that noise
 */
export const km2ToM2 = (km2: number): number => Math.round(km2 * M2_PER_KM2)

/**
 * Basin area from the API (m²) shown as km², without the unit:
 * 27516000 -> "27.52", 1771 -> "0.0018", missing -> "—"
 *
 * Areas under 1 km² keep more decimals so small basins don't show as "0"
 */
export const formatAreaKm2 = (areaM2?: number | string | null): string => {
  const m2 = toNumber(areaM2)
  if (m2 === null) return '—'

  const km2 = m2 / M2_PER_KM2
  const maxDecimals = km2 < 1 ? 4 : 2
  return formatLocaleNumber(km2, maxDecimals)
}
