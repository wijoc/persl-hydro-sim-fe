<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'

import type { IconName } from '@/core/icons'

import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import SearchInput from '@/core/components/molecules/form/SearchInput.vue'
import { useGlobalSearch } from '@/core/composables/useGlobalSearch'

import { SEARCH_MIN_LENGTH } from '@/core/types/search-api'
import type { SearchResult, SearchResultType } from '@/core/types/search-api'

const router = useRouter()
const { keyword, results, isLoading, hasError, clear } = useGlobalSearch()

/** Same icons as the sidebar menu */
const groups: Array<{ type: SearchResultType; label: string; icon: IconName }> = [
  { type: 'project', label: 'Projects', icon: 'folder' },
  { type: 'basin', label: 'Basins', icon: 'layer' },
  { type: 'dataset', label: 'Datasets', icon: 'database' },
]

/** Only the groups that have results, in the order above */
const visibleGroups = computed(() => {
  return groups
    .map((group) => {
      return {
        ...group,
        items: results.value.filter((result) => result.type === group.type),
      }
    })
    .filter((group) => group.items.length > 0)
})

/** Dropdown */
const isOpen = ref(false)
const searchRef = ref<HTMLElement | null>(null)

const hasKeyword = computed(() => keyword.value.trim().length >= SEARCH_MIN_LENGTH)
const showDropdown = computed(() => isOpen.value && hasKeyword.value)

const open = () => {
  isOpen.value = true
}

const close = () => {
  isOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  const element = searchRef.value
  if (element && !element.contains(event.target as Node)) {
    close()
  }
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleEscape)
})

const resultRoute = (result: SearchResult): RouteLocationRaw => {
  if (result.type === 'basin') {
    return { name: 'basin-detail', params: { id: result.uid } }
  }

  if (result.type === 'dataset') {
    return { name: 'dataset-detail', params: { id: result.uid } }
  }

  return { name: 'project-detail', params: { id: result.uid } }
}

const openResult = async (result: SearchResult) => {
  close()
  clear()
  await router.push(resultRoute(result))
}
</script>

<template>
  <div ref="searchRef" class="relative w-full" @focusin="open">
    <SearchInput
      v-model="keyword"
      size="sm"
      :with-icon="true"
      :attributes="{
        id: 'global-search',
        type: 'search',
        placeholder: 'Search projects, basins, datasets...',
        autocomplete: 'off',
        'aria-label': 'Search',
        'aria-controls': 'global-search-results',
        'aria-expanded': showDropdown,
      }"
      :input-class="'navbar-form-search'"
      :wrapper-class="'w-full'"
      @update:model-value="open"
    />

    <div
      v-if="showDropdown"
      id="global-search-results"
      class="absolute left-0 right-0 top-full mt-2 max-h-[70vh] overflow-y-auto bg-white shadow-lg rounded-lg py-2 z-50 border border-gray-200"
    >
      <p v-if="isLoading && results.length === 0" class="px-4 py-2 text-sm text-gray-500">
        Searching...
      </p>

      <p v-else-if="hasError" class="px-4 py-2 text-sm text-destructive">
        Search failed. Please try again.
      </p>

      <p v-else-if="visibleGroups.length === 0" class="px-4 py-2 text-sm text-gray-500">
        No results for "{{ keyword.trim() }}"
      </p>

      <div v-for="group in visibleGroups" :key="group.type" class="py-1">
        <span class="block px-4 py-1 text-xs font-semibold uppercase text-gray-500">
          {{ group.label }}
        </span>

        <button
          v-for="item in group.items"
          :key="item.uid"
          type="button"
          class="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-accent hover:text-accent-foreground"
          @click="openResult(item)"
        >
          <BaseIcon :name="group.icon" :size="18" />
          <span class="flex flex-col min-w-0">
            <span class="text-sm truncate">{{ item.title }}</span>
            <span v-if="item.subtitle" class="text-xs text-gray-500 truncate">
              {{ item.subtitle }}
            </span>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
