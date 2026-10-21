import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchLandUsageOptions } from '@/modules/setting/types/land-usage-api'
import type { SelectOption } from '@/core/types/api_common'

/** TTL for Land Usage Options cache (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000

export const useLandUsageStore = defineStore('landUsage', () => {
  const options = ref<SelectOption[]>([])
  const isLoadingOptions = ref(false)
  const lastFetched = ref<number | null>(null)
  let fetchPromise: Promise<SelectOption[]> | null = null

  const isCacheValid = (): boolean => {
    if (!lastFetched.value) return false
    return Date.now() - lastFetched.value < CACHE_TTL_MS
  }

  const getLandUsageOptions = async (forceRefresh = false): Promise<SelectOption[]> => {
    if (!forceRefresh && isCacheValid()) {
      return options.value
    }

    if (fetchPromise) {
      return fetchPromise
    }

    isLoadingOptions.value = true
    fetchPromise = (async () => {
      try {
        // Fetches with view = option
        options.value = await fetchLandUsageOptions()
        lastFetched.value = Date.now()
        return options.value
      } catch (error) {
        console.error('Failed to fetch land usage options in store:', error)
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
    getLandUsageOptions,
    invalidateCache,
  }
})
