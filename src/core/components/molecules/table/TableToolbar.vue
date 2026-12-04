<script setup lang="ts">
import SearchInput from '@/core/components/molecules/form/SearchInput.vue'

interface Props {
  modelValue?: string
  searchPlaceholder?: string
  showingCount?: number
  totalCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  searchPlaceholder: 'Search...',
  showingCount: 0,
  totalCount: 0,
})

const emit = defineEmits(['update:modelValue'])

const handleSearchInput = (value: string) => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="card">
    <div class="card-body px-4 py-3 py-2">
      <div class="flex gap-3">
        <SearchInput
          :model-value="modelValue"
          @update:model-value="handleSearchInput"
          :input-class="'w-full mr-2'"
          :attributes="{ placeholder: searchPlaceholder }"
        />
        <!-- Slot for custom filters (e.g., status, location dropdowns) -->
        <slot name="filters"></slot>
      </div>
      <!-- <div class="border-t border-gray-300 mt-3 pt-2 text-sm font-light italic">
        Showing <span class="font-bold">{{ showingCount }}</span> of
        <span class="font-bold">{{ totalCount }}</span>
      </div> -->
    </div>
  </div>
</template>
