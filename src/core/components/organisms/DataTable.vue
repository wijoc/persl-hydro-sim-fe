<script setup lang="ts">
import TablePagination from '@/core/components/molecules/table/TablePagination.vue'

interface TableHeader {
  text: string
  key: string
  /** CSS width value applied via <col> (e.g. '8rem', '10%'). Works best with table-fixed. */
  width?: string
  /** Extra classes applied to the <th> header cell */
  headerClass?: string
  /** Extra classes applied to every <td> cell in this column */
  class?: string
}

interface Props {
  headers: TableHeader[]
  data: any[]
  showPagination?: boolean
  currentPage?: number
  totalPages?: number
  itemsPerPage?: number
  totalItems?: number
  /** Shows a loading row instead of the data */
  loading?: boolean
  /** Used with the `row-detail` slot : return true to show the detail row under that row */
  isRowExpanded?: (row: any, index: number) => boolean
}

const props = withDefaults(defineProps<Props>(), {
  headers: () => [],
  data: () => [],
  showPagination: false,
  currentPage: 1,
  totalPages: 1,
  itemsPerPage: 10,
  totalItems: 0,
  loading: false,
})

const emit = defineEmits(['page-change'])

const handlePageChange = (page: number) => {
  emit('page-change', page)
}
</script>

<template>
  <div class="border border-gray-300 rounded-lg overflow-hidden">
    <table class="table-fixed w-full">
      <!-- Column widths — only rendered when at least one header defines a width -->
      <colgroup v-if="headers.some((h) => h.width)">
        <col
          v-for="(header, index) in headers"
          :key="index"
          :style="header.width ? { width: header.width } : undefined"
        />
      </colgroup>

      <thead>
        <tr class="bg-accent">
          <th
            class="font-semibold border-r border-b border-gray-200 last:border-r-0 p-2"
            :class="header.headerClass"
            v-for="(header, index) in headers"
            :key="index"
          >
            {{ header.text }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-200 bg-white">
        <tr v-if="loading">
          <td :colspan="headers.length" class="text-center p-4 text-gray-500">Loading...</td>
        </tr>
        <template v-else v-for="(row, rowIndex) in data" :key="rowIndex">
          <tr class="hover:bg-gray-50 transition-colors">
            <td
              class="border-r border-b border-gray-200 last:border-r-0 p-2"
              :class="header.class"
              v-for="(header, colIndex) in headers"
              :key="colIndex"
            >
              <!-- Scoped slot for custom cell rendering, falls back to raw data -->
              <slot :name="'cell-' + header.key" :row="row" :index="rowIndex">
                {{ row[header.key] }}
              </slot>
            </td>
          </tr>

          <!-- Optional : full-width detail row under a row, shown while isRowExpanded returns true -->
          <tr v-if="$slots['row-detail'] && isRowExpanded?.(row, rowIndex)">
            <td :colspan="headers.length" class="border-b border-gray-200 bg-gray-50 p-0">
              <slot name="row-detail" :row="row" :index="rowIndex" />
            </td>
          </tr>
        </template>
        <tr v-if="!loading && data.length === 0">
          <td :colspan="headers.length" class="text-center p-4 text-gray-500">No data available</td>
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
