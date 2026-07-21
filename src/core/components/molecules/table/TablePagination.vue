<script setup lang="ts">
import Pagination from '@/core/components/molecules/page/Pagination.vue'

interface Props {
  currentPage: number
  totalPages: number
  itemsPerPage: number
  totalItems: number
}

const props = withDefaults(defineProps<Props>(), {
  currentPage: 1,
  totalPages: 1,
  itemsPerPage: 10,
  totalItems: 0,
})

const emit = defineEmits(['page-change'])
</script>

<template>
  <div class="flex justify-between mt-2 p-2 bg-white">
    <div class="text-sm font-light italic">
      Page <span class="font-medium">{{ currentPage }}</span> of
      <span class="font-medium">{{ totalPages }}</span> (<span class="font-medium">{{
        itemsPerPage <= totalItems ? itemsPerPage : totalItems
      }}</span>
      items per page from <span class="font-medium">{{ totalItems }}</span> total items)
    </div>
    <Pagination
      :current-page="currentPage"
      :total-pages="totalPages"
      @page-change="emit('page-change', $event)"
    />
  </div>
</template>
