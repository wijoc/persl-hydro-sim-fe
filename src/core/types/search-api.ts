import { fetchBasins } from '@/modules/basin/types/api'
import { fetchDatasets } from '@/modules/dataset/types/api'
import { fetchProjects } from '@/modules/project/types/api'
import type { BasinOverview } from '@/modules/basin/types/basin'
import type { DatasetOverview } from '@/modules/dataset/types/dataset'
import type { ProjectOverview } from '@/modules/project/types/project'

export type SearchResultType = 'basin' | 'project' | 'dataset'

export interface SearchResult {
  type: SearchResultType
  uid: string
  title: string
  subtitle: string | null
  status: string | null
}

/** Shortest keyword we search for, shorter ones would match almost everything */
export const SEARCH_MIN_LENGTH = 2

/**
 * Navbar search: asks the basin, project and dataset list endpoints at the same time
 * and merges their results. At most `limit` results per type.
 *
 * A module that fails (e.g. 403 because the user may not read it) is left out,
 * the others still show. Only when every module fails is it an error.
 */
export const fetchGlobalSearch = async (keyword: string, limit = 5): Promise<SearchResult[]> => {
  const [projectResponse, basinResponse, datasetResponse] = await Promise.allSettled([
    fetchProjects({ search: keyword, limit: limit, page: 1 }),
    fetchBasins({ search: keyword, limit: limit, page: 1 }),
    fetchDatasets({ search: keyword, limit: limit, page: 1 }),
  ])

  const allFailed =
    projectResponse.status === 'rejected' &&
    basinResponse.status === 'rejected' &&
    datasetResponse.status === 'rejected'

  if (allFailed) {
    throw projectResponse.reason
  }

  const results: SearchResult[] = []

  if (projectResponse.status === 'fulfilled') {
    const projects = projectResponse.value[0] as ProjectOverview[]
    for (const project of projects) {
      results.push({
        type: 'project',
        uid: project.uid,
        title: project.name,
        subtitle: project.basin?.name || null,
        status: project.status || null,
      })
    }
  }

  if (basinResponse.status === 'fulfilled') {
    const basins = basinResponse.value[0] as BasinOverview[]
    for (const basin of basins) {
      results.push({
        type: 'basin',
        uid: basin.uid,
        title: basin.name,
        subtitle: basin.location || null,
        status: basin.status || null,
      })
    }
  }

  if (datasetResponse.status === 'fulfilled') {
    const datasets = datasetResponse.value[0] as DatasetOverview[]
    for (const dataset of datasets) {
      results.push({
        type: 'dataset',
        uid: dataset.uid,
        title: dataset.name,
        subtitle: dataset.basin?.name || null,
        status: dataset.status || null,
      })
    }
  }

  return results
}
