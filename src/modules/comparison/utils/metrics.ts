import type { Methods } from '@/core/types/constant'
import type { ComparedSimulation, RegressionMetrics } from '@/modules/comparison/types/comparison'

/** Used when the backend sends no metrics for a method, every value then shows as N/A */
export const EMPTY_REGRESSION_METRICS: RegressionMetrics = {
  nse: null,
  rmse: null,
  pbias: null,
  rSquare: null,
}

/**
 * Backend metrics of one method of a simulation.
 * They come from the compare API; never calculate them in the frontend.
 */
export const getRegressionMetrics = (
  simulation: ComparedSimulation | undefined,
  method: Methods,
): RegressionMetrics => simulation?.metrics[method] ?? EMPTY_REGRESSION_METRICS

/** Regression metric value, "N/A" when the backend did not provide it */
export const formatMetric = (value: number | null, decimals = 3, unit = ''): string =>
  value === null ? 'N/A' : `${value.toFixed(decimals)}${unit}`

/** Performance ratings for monthly streamflow (Moriasi et al.), empty for a missing value */
export const rateNse = (value: number | null): string => {
  if (value === null) return ''
  if (value > 0.75) return 'Very Good'
  if (value > 0.65) return 'Good'
  if (value > 0.5) return 'Satisfactory'
  return 'Unsatisfactory'
}

export const ratePbias = (value: number | null): string => {
  if (value === null) return ''
  const abs = Math.abs(value)
  if (abs < 10) return 'Very Good'
  if (abs < 15) return 'Good'
  if (abs < 25) return 'Satisfactory'
  return 'Unsatisfactory'
}

export const rateRSquare = (value: number | null): string => {
  if (value === null) return ''
  if (value > 0.85) return 'Very Good'
  if (value > 0.75) return 'Good'
  if (value > 0.6) return 'Satisfactory'
  return 'Unsatisfactory'
}
