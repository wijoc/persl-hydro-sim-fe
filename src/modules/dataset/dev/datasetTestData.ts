/**
 * Development only: builds a filled-in dataset form so the create page can be
 * tested without typing every field by hand.
 * Only import this behind `import.meta.env.DEV`, so it never ships to production.
 */
import { ET_SOURCE, NORMALIZATION_MODE } from '@/core/types/constant'
import type { BasinOptionItem } from '@/modules/basin/stores/BasinStore'
import type { DatasetForm } from '@/modules/dataset/types/dataset'

export const createDatasetTestData = (basinOptions: BasinOptionItem[]): DatasetForm => {
  if (basinOptions.length === 0) {
    throw new Error('No basins available. Create a basin first.')
  }

  const randomIndex = Math.floor(Math.random() * basinOptions.length)
  const pickedBasin = basinOptions[randomIndex]!

  /** A timestamp keeps test datasets apart if the name must be unique */
  const timestamp = new Date().toLocaleString()

  return {
    name: `Test Dataset ${timestamp}`,
    basin: pickedBasin.value,
    /** Same year as the sample CSV files, so they can be uploaded right away */
    startYear: '2001',
    endYear: '2001',
    resolution: 'daily',
    normalizationMode: NORMALIZATION_MODE.AUTOMATIC,
    etSource: ET_SOURCE.MANUAL,
    file: undefined,
  }
}
