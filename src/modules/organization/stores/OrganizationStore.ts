import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchOrganizationOptions } from '@/modules/organization/types/api'
import type { SelectOption } from '@/core/types/api_common'

/** TTL for Organization Options cache (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000

/** Organizations are only listed for a superadmin */
export const useOrganizationStore = defineStore('organization', () => {
  const options = ref<SelectOption[]>([])
  const isLoadingOptions = ref(false)
  const lastFetched = ref<number | null>(null)
  let fetchPromise: Promise<SelectOption[]> | null = null

  const isCacheValid = (): boolean => {
    if (!lastFetched.value) return false
    return Date.now() - lastFetched.value < CACHE_TTL_MS
  }

  const getOrganizationOptions = async (forceRefresh = false): Promise<SelectOption[]> => {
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
        options.value = await fetchOrganizationOptions()
        lastFetched.value = Date.now()
        return options.value
      } catch (error) {
        console.error('Failed to fetch organization options in store:', error)
        return options.value
      } finally {
        isLoadingOptions.value = false
        fetchPromise = null
      }
    })()

    return fetchPromise
  }

  /** Call after an organization is created, renamed or deleted */
  const invalidateCache = () => {
    lastFetched.value = null
  }

  return {
    options,
    isLoadingOptions,
    lastFetched,
    isCacheValid,
    getOrganizationOptions,
    invalidateCache,
  }
})
