<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  currentPage: number
  totalPages: number
}

const props = withDefaults(defineProps<Props>(), {
  currentPage: 1,
  totalPages: 1,
})

const emit = defineEmits(['page-change'])

const visiblePages = computed(() => {
  if (props.totalPages <= 1) {
    return [1]
  }

  const pages: number[] = []
  if (props.currentPage - 1 >= 1) {
    pages.push(props.currentPage - 1)
  }
  pages.push(props.currentPage)
  if (props.currentPage + 1 <= props.totalPages) {
    pages.push(props.currentPage + 1)
  }

  return pages
})

const previousPage = () => {
  if (props.currentPage > 1) {
    emit('page-change', props.currentPage - 1)
  }
}

const nextPage = () => {
  if (props.currentPage < props.totalPages) {
    emit('page-change', props.currentPage + 1)
  }
}

const goToPage = (page: number) => {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('page-change', page)
  }
}
</script>

<template>
  <div class="flex gap-2 justify-center items-center">
    <div
      @click="previousPage"
      :class="[
        'flex items-center justify-center border rounded px-1.5 py-1 h-fit transition-colors',
        currentPage <= 1
          ? 'border-gray-200 text-gray-300 cursor-not-allowed'
          : 'border-gray-300 text-gray-600 cursor-pointer hover:bg-gray-50'
      ]"
    >
      <BaseIcon name="caret-left" :width="17" :height="20" />
    </div>

    <div
      v-for="page in visiblePages"
      :key="page"
      @click="goToPage(page)"
      :class="[
        'flex items-center justify-center font-medium text-sm rounded px-3 py-1 h-fit transition-colors',
        page === currentPage
          ? 'bg-accent text-accent-foreground cursor-default'
          : 'border border-gray-300 text-gray-600 cursor-pointer hover:bg-gray-50'
      ]"
    >
      {{ page }}
    </div>

    <div
      @click="nextPage"
      :class="[
        'flex items-center justify-center border rounded px-1.5 py-1 h-fit transition-colors',
        currentPage >= totalPages
          ? 'border-gray-200 text-gray-300 cursor-not-allowed'
          : 'border-gray-300 text-gray-600 cursor-pointer hover:bg-gray-50'
      ]"
    >
      <BaseIcon name="caret-right" :width="17" :height="20" />
    </div>
  </div>
</template>
