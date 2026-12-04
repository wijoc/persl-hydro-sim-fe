import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchProject, fetchProjects } from '@/modules/project/types/api'
import type { ProjectDetailResponse } from '@/modules/project/types/api'
import type { SelectOption } from '@/core/types/api_common'
import { isMethod, type Methods } from '@/core/types/constant'
import type { ProjectOverview } from '@/modules/project/types/project'

export interface ProjectOptionItem extends SelectOption<string> {
  methods: Methods[]
  resolution: string
  basinId?: string
  dataset?: { uid: string; name: string }
}

interface BasinProjectCacheEntry {
  options: ProjectOptionItem[]
  timestamp: number
}

/** TTL for Project Options cache (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000

export const useProjectStore = defineStore('project', () => {
  const options = ref<SelectOption<string | number>[]>([])
  const basinProjectsCache = ref<Record<string, BasinProjectCacheEntry>>({})
  const isLoadingOptions = ref(false)
  const lastFetched = ref<number | null>(null)
  let fetchPromise: Promise<SelectOption<string | number>[]> | null = null
  const basinFetchPromises = new Map<string, Promise<ProjectOptionItem[]>>()

  /**
   * Goes up on every reset. A request that started before a reset
   * (e.g. still loading while the user switched organization) sees a different
   * number when it finishes, so it doesn't put the old data back in the cache
   */
  let cacheVersion = 0

  const isCacheValid = (): boolean => {
    if (!lastFetched.value) return false
    return Date.now() - lastFetched.value < CACHE_TTL_MS
  }

  const isBasinCacheValid = (basinId: string): boolean => {
    const entry = basinProjectsCache.value[basinId]
    if (!entry) return false
    return Date.now() - entry.timestamp < CACHE_TTL_MS
  }

  const getProjectOptions = async (
    forceRefresh = false,
  ): Promise<SelectOption<string | number>[]> => {
    if (!forceRefresh && isCacheValid()) {
      return options.value
    }

    if (fetchPromise) {
      return fetchPromise
    }

    isLoadingOptions.value = true
    const requestVersion = cacheVersion
    fetchPromise = (async () => {
      try {
        const [fetchedOptions] = await fetchProjects({ view: 'option' })
        if (requestVersion !== cacheVersion) return []
        options.value = (fetchedOptions as SelectOption<string | number>[]) || []
        lastFetched.value = Date.now()
        return options.value
      } catch (error) {
        console.error('Failed to fetch project options in store:', error)
        return options.value
      } finally {
        isLoadingOptions.value = false
        fetchPromise = null
      }
    })()

    return fetchPromise
  }

  const getProjectsByBasin = async (
    basinId: string,
    forceRefresh = false,
  ): Promise<ProjectOptionItem[]> => {
    if (!basinId) return []

    const cached = basinProjectsCache.value[basinId]
    if (!forceRefresh && cached && isBasinCacheValid(basinId)) {
      return cached.options
    }

    const pending = basinFetchPromises.get(basinId)
    if (pending) {
      return pending
    }

    isLoadingOptions.value = true
    const requestVersion = cacheVersion
    const promise = (async () => {
      try {
        const [fetchedProjects] = await fetchProjects({ basin: basinId, limit: 100 })
        if (requestVersion !== cacheVersion) return []
        const items: ProjectOptionItem[] = ((fetchedProjects as ProjectOverview[]) || []).map((p) => ({
          value: p.uid,
          label: p.name,
          methods: Array.isArray(p.methods) ? p.methods.filter(isMethod) : [],
          resolution: p.resolution,
          basinId: p.basin?.uid,
          dataset: p.dataset ? { uid: p.dataset.uid, name: p.dataset.name } : undefined,
        }))

        basinProjectsCache.value[basinId] = {
          options: items,
          timestamp: Date.now(),
        }
        return items
      } catch (error) {
        console.error(`Failed to fetch project options for basin ${basinId}:`, error)
        return basinProjectsCache.value[basinId]?.options || []
      } finally {
        isLoadingOptions.value = false
        basinFetchPromises.delete(basinId)
      }
    })()

    basinFetchPromises.set(basinId, promise)
    return promise
  }

  /** Project opened in Project Detail, reused by its sub pages (e.g. Calibration) */
  const currentProject = ref<ProjectDetailResponse | null>(null)

  const setCurrentProject = (project: ProjectDetailResponse | null) => {
    currentProject.value = project
  }

  const projectDetailFetchPromises = new Map<string, Promise<ProjectDetailResponse>>()

  /** Use the opened project when it matches, otherwise fetch it (e.g. page refresh) */
  const getProjectDetail = async (projectId: string): Promise<ProjectDetailResponse> => {
    if (currentProject.value && currentProject.value.uid === projectId) {
      return currentProject.value
    }

    /** Share the request when several callers ask for the same project at once */
    const pending = projectDetailFetchPromises.get(projectId)
    if (pending) {
      return pending
    }

    const requestVersion = cacheVersion
    const promise = (async () => {
      try {
        const project = await fetchProject(projectId)
        if (requestVersion === cacheVersion) {
          currentProject.value = project
        }
        return project
      } finally {
        projectDetailFetchPromises.delete(projectId)
      }
    })()

    projectDetailFetchPromises.set(projectId, promise)
    return promise
  }

  const invalidateCache = () => {
    lastFetched.value = null
    basinProjectsCache.value = {}
  }

  /** Forget everything, used when the user or the organization changes */
  const reset = () => {
    cacheVersion += 1
    options.value = []
    basinProjectsCache.value = {}
    isLoadingOptions.value = false
    lastFetched.value = null
    fetchPromise = null
    basinFetchPromises.clear()
    currentProject.value = null
    projectDetailFetchPromises.clear()
  }

  return {
    options,
    basinProjectsCache,
    isLoadingOptions,
    lastFetched,
    isCacheValid,
    isBasinCacheValid,
    getProjectOptions,
    getProjectsByBasin,
    invalidateCache,
    currentProject,
    setCurrentProject,
    getProjectDetail,
    reset,
  }
})
