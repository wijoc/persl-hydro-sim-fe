import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchProjects } from '@/modules/project/types/api'
import type { SelectOption } from '@/core/types/api_common'

/** TTL for Project Options cache (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000

export const useProjectStore = defineStore('project', () => {
  const options = ref<SelectOption<string | number>[]>([])
  const isLoadingOptions = ref(false)
  const lastFetched = ref<number | null>(null)
  let fetchPromise: Promise<SelectOption<string | number>[]> | null = null

  const isCacheValid = (): boolean => {
    if (!lastFetched.value) return false
    return Date.now() - lastFetched.value < CACHE_TTL_MS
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
    fetchPromise = (async () => {
      try {
        const [fetchedOptions] = await fetchProjects({ view: 'option' })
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

  const invalidateCache = () => {
    lastFetched.value = null
  }

  return {
    options,
    isLoadingOptions,
    lastFetched,
    isCacheValid,
    getProjectOptions,
    invalidateCache,
  }
})
