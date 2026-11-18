import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchBasin, fetchBasins } from '@/modules/basin/types/api'
import { mapToBasinDetail } from '@/modules/basin/types/mapper'
import type { BasinDetail } from '@/modules/basin/types/basin'
import type { SelectOption } from '@/core/types/api_common'

export interface BasinOptionItem extends SelectOption<string> {
  country?: string
  region?: string
  area?: number | string
}

interface BasinDetailCacheEntry {
  detail: BasinDetail
  timestamp: number
}

/** TTL for Basin Options and Basin Detail cache (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000

export const useBasinStore = defineStore('basin', () => {
  const options = ref<BasinOptionItem[]>([])
  const isLoadingOptions = ref(false)
  const lastFetched = ref<number | null>(null)
  let fetchPromise: Promise<BasinOptionItem[]> | null = null

  /**
   * Map options (view=optionmap) carry area, country and region, which the
   * plain options (view=option) don't, so they are cached separately
   */
  const mapOptions = ref<BasinOptionItem[]>([])
  const mapLastFetched = ref<number | null>(null)
  let mapFetchPromise: Promise<BasinOptionItem[]> | null = null
  const detailsCache = ref<Record<string, BasinDetailCacheEntry>>({})
  const detailFetchPromises = new Map<string, Promise<BasinDetail>>()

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

  const getBasinOptions = async (forceRefresh = false): Promise<BasinOptionItem[]> => {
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
        const [fetchedOptions] = await fetchBasins({ view: 'option' })
        if (requestVersion !== cacheVersion) return []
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

  const getBasinMapOptions = async (forceRefresh = false): Promise<BasinOptionItem[]> => {
    const isMapCacheValid =
      mapLastFetched.value !== null && Date.now() - mapLastFetched.value < CACHE_TTL_MS
    if (!forceRefresh && isMapCacheValid) {
      return mapOptions.value
    }

    if (mapFetchPromise) {
      return mapFetchPromise
    }

    const requestVersion = cacheVersion
    mapFetchPromise = (async () => {
      try {
        const [fetchedOptions] = await fetchBasins({ view: 'optionmap' })
        if (requestVersion !== cacheVersion) return []
        mapOptions.value = fetchedOptions || []
        mapLastFetched.value = Date.now()
        return mapOptions.value
      } catch (error) {
        console.error('Failed to fetch basin map options in store:', error)
        return mapOptions.value
      } finally {
        mapFetchPromise = null
      }
    })()

    return mapFetchPromise
  }

  const isDetailCacheValid = (basinId: string): boolean => {
    const entry = detailsCache.value[basinId]
    if (!entry) return false
    return Date.now() - entry.timestamp < CACHE_TTL_MS
  }

  /** Basin detail from the cache, fetched from the API when missing or expired */
  const getBasinDetail = async (basinId: string, forceRefresh = false): Promise<BasinDetail> => {
    const cachedEntry = detailsCache.value[basinId]
    if (!forceRefresh && cachedEntry && isDetailCacheValid(basinId)) {
      return cachedEntry.detail
    }

    const pendingPromise = detailFetchPromises.get(basinId)
    if (pendingPromise) {
      return pendingPromise
    }

    const requestVersion = cacheVersion
    const promise = (async () => {
      try {
        const data = await fetchBasin(basinId)
        const detail = mapToBasinDetail(data)
        if (requestVersion === cacheVersion) {
          detailsCache.value[basinId] = { detail, timestamp: Date.now() }
        }
        return detail
      } finally {
        detailFetchPromises.delete(basinId)
      }
    })()
    detailFetchPromises.set(basinId, promise)

    return promise
  }

  /** Drop the cached options, and the cached detail of a basin when one is given */
  const invalidateCache = (basinId?: string) => {
    lastFetched.value = null
    mapLastFetched.value = null
    if (basinId) {
      delete detailsCache.value[basinId]
    }
  }

  /** Forget everything, used when the user or the organization changes */
  const reset = () => {
    cacheVersion += 1
    options.value = []
    isLoadingOptions.value = false
    lastFetched.value = null
    fetchPromise = null
    mapOptions.value = []
    mapLastFetched.value = null
    mapFetchPromise = null
    detailsCache.value = {}
    detailFetchPromises.clear()
  }

  return {
    options,
    mapOptions,
    isLoadingOptions,
    lastFetched,
    isCacheValid,
    getBasinOptions,
    getBasinMapOptions,
    getBasinDetail,
    invalidateCache,
    reset,
  }
})
