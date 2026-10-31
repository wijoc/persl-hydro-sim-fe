/** Parses API values that may arrive as strings; missing or invalid values become null */
export const toNumber = (value?: number | string | null): number | null => {
  if (value === undefined || value === null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/** Fixed decimals for display, "—" for a missing value */
export const formatNumber = (value: number | null, decimals = 2): string =>
  value === null ? '—' : value.toFixed(decimals)

/** Like formatNumber, with a "+" in front of positive values */
export const formatSigned = (value: number | null, decimals = 2): string =>
  value === null ? '—' : `${value > 0 ? '+' : ''}${value.toFixed(decimals)}`

/** a - b, or null when either side is missing */
export const subtract = (a: number | null, b: number | null): number | null =>
  a === null || b === null ? null : a - b

const presentValues = (values: (number | null)[]) =>
  values.filter((value): value is number => value !== null)

/** Average of the non-null values, null when there are none */
export const meanOf = (values: (number | null)[]): number | null => {
  const present = presentValues(values)
  return present.length ? present.reduce((sum, value) => sum + value, 0) / present.length : null
}

/** Largest non-null value, null when there are none */
export const peakOf = (values: (number | null)[]): number | null => {
  const present = presentValues(values)
  return present.length ? Math.max(...present) : null
}

/** Thousand separators and at most `maxDecimals` decimals ("12,500.5"),
 * return "—" for a missing value
 *
 * Utils for formatting numbers in polygons and coordinates dataa */
export const formatLocaleNumber = (value: number | null, maxDecimals = 2): string =>
  value === null ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: maxDecimals })

/** Latitude/longitude with the 6 decimals from the API response (~0.11 m):
 * -7 to "-7.000000"
 * return "—" when missing */
export const formatCoordinate = (value?: number | string | null): string =>
  formatNumber(toNumber(value), 6)
