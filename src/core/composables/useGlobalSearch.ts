import { ref, watch } from 'vue'

import { fetchGlobalSearch, SEARCH_MIN_LENGTH } from '@/core/types/search-api'
import type { SearchResult } from '@/core/types/search-api'

/** Wait this long after the last keystroke before searching */
const DEBOUNCE_MS = 300

export function useGlobalSearch() {
  const keyword = ref('')
  const results = ref<SearchResult[]>([])
  const isLoading = ref(false)
  const hasError = ref(false)

  let debounceTimer: ReturnType<typeof setTimeout> | undefined

  /** Every search gets a number.
   * When an older, slower response arrives after a newer one,
   * its number no longer matches and it is ignored, so "ab" can't overwrite "abc" results. */
  let latestRequestId = 0

  const runSearch = async (text: string) => {
    latestRequestId = latestRequestId + 1
    const requestId = latestRequestId

    isLoading.value = true
    hasError.value = false

    try {
      const data = await fetchGlobalSearch(text)
      if (requestId === latestRequestId) {
        results.value = data
      }
    } catch (error) {
      if (requestId === latestRequestId) {
        console.error('Global search failed:', error)
        results.value = []
        hasError.value = true
      }
    } finally {
      if (requestId === latestRequestId) {
        isLoading.value = false
      }
    }
  }

  watch(keyword, (value) => {
    clearTimeout(debounceTimer)
    const text = value.trim()

    if (text.length < SEARCH_MIN_LENGTH) {
      latestRequestId = latestRequestId + 1 // drop any response still on its way
      results.value = []
      isLoading.value = false
      hasError.value = false
      return
    }

    debounceTimer = setTimeout(() => runSearch(text), DEBOUNCE_MS)
  })

  const clear = () => {
    keyword.value = ''
  }

  return { keyword, results, isLoading, hasError, clear }
}
