import type { Methods } from '@/core/types/constant'
import type { SimulationPeriod } from '@/modules/project/types/project'
import type { ComparedSimulation } from '@/modules/comparison/types/comparison'

export interface AlignedPeriod {
  key: string
  label: string
}

/**
 * Period of the year a row belongs to, ignoring the year: "MM-periodIndex" (e.g. "03-2").
 * Monthly rows always have periodIndex 1, biweekly rows have 1 or 2 within each month.
 * To compare the same time period instead of the same season, key by the full date here.
 */
export const getPeriodKey = (period: SimulationPeriod) =>
  `${period.date.slice(5, 7)}-${period.periodIndex}`

/** Union of the periods of all given simulations, in calendar order */
export const alignPeriods = (simulations: (ComparedSimulation | undefined)[]): AlignedPeriod[] => {
  const labels = new Map<string, string>()
  simulations.forEach((simulation) =>
    simulation?.periods.forEach((period) => {
      const key = getPeriodKey(period)
      if (!labels.has(key)) labels.set(key, period.label)
    }),
  )
  return [...labels.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, label]) => ({ key, label }))
}

/** One value per aligned period, null where the simulation has no row for that period */
export const getPeriodValues = (
  simulation: ComparedSimulation | undefined,
  periods: AlignedPeriod[],
  pick: (period: SimulationPeriod) => number | null,
): (number | null)[] => {
  const rowsByKey = new Map((simulation?.periods ?? []).map((row) => [getPeriodKey(row), row]))
  return periods.map(({ key }) => {
    const row = rowsByKey.get(key)
    return row ? pick(row) : null
  })
}

export const pickObserved = (period: SimulationPeriod) => period.observedDischarge

/** Simulated discharge (totalRunOff, m³/s) of one method */
export const pickRunOff = (method: Methods) => (period: SimulationPeriod) =>
  period.methods[method]?.totalRunOff ?? null
