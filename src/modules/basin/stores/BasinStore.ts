import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchBasins } from '@/modules/basin/types/api'
import type { SelectOption } from '@/core/types/api_common'

/** TTL for Basin Options cache (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000

export const useBasinStore = defineStore('basin', () => {
  const options = ref<SelectOption<string>[]>([])
  const isLoadingOptions = ref(false)
  const lastFetched = ref<number | null>(null)
  let fetchPromise: Promise<SelectOption<string>[]> | null = null

  const isCacheValid = (): boolean => {
    if (!lastFetched.value) return false
    return Date.now() - lastFetched.value < CACHE_TTL_MS
  }

  const getBasinOptions = async (forceRefresh = false): Promise<SelectOption<string>[]> => {
    if (!forceRefresh && isCacheValid()) {
      return options.value
    }

    if (fetchPromise) {
      return fetchPromise
    }

    isLoadingOptions.value = true
    fetchPromise = (async () => {
      try {
        const [fetchedOptions] = await fetchBasins({ view: 'option' })
        options.value = fetchedOptions || []
        lastFetched.value = Date.now()
        return options.value
      } catch (error) {
        console.error('Failed to fetch basin options in store:', error)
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
    getBasinOptions,
    invalidateCache,
  }
})
