<script setup lang="ts">
import TablePagination from '@/core/components/molecules/TablePagination.vue'

interface TableHeader {
  text: string
  key: string
}

interface Props {
  headers: TableHeader[]
  data: any[]
  showPagination?: boolean
  currentPage?: number
  totalPages?: number
  itemsPerPage?: number
  totalItems?: number
}

const props = withDefaults(defineProps<Props>(), {
  headers: () => [],
  data: () => [],
  showPagination: false,
  currentPage: 1,
  totalPages: 1,
  itemsPerPage: 10,
  totalItems: 0,
})

const emit = defineEmits(['page-change'])

const handlePageChange = (page: number) => {
  emit('page-change', page)
}
</script>

<template>
  <div class="border border-gray-300 rounded-lg overflow-hidden">
    <table class="table-fixed w-full">
      <thead>
        <tr class="bg-accent">
          <th
            class="font-semibold border-r border-b border-gray-200 last:border-r-0 p-2"
            v-for="(header, index) in headers"
            :key="index"
          >
            {{ header.text }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-200 bg-white">
        <tr
          v-for="(row, rowIndex) in data"
          :key="rowIndex"
          class="hover:bg-gray-50 transition-colors"
        >
          <td
            class="border-r border-b border-gray-200 last:border-r-0 p-2"
            v-for="(header, colIndex) in headers"
            :key="colIndex"
          >
            <!-- Scoped slot for custom cell rendering, falls back to raw data -->
            <slot :name="'cell-' + header.key" :row="row" :index="rowIndex">
              {{ row[header.key] }}
            </slot>
          </td>
        </tr>
        <tr v-if="data.length === 0">
          <td :colspan="headers.length" class="text-center p-4 text-gray-500">
            No data available
          </td>
        </tr>
      </tbody>
    </table>
    
    <TablePagination
      v-if="showPagination"
      :current-page="currentPage"
      :total-pages="totalPages"
      :items-per-page="itemsPerPage"
      :total-items="totalItems"
      @page-change="handlePageChange"
    />
  </div>
</template>
