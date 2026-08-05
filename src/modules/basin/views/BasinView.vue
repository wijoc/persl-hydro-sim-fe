<script setup lang="ts">
import type { ButtonGroupItem, TableHeader, SummaryWidgetCardItem } from '@/core/types/type_common'
import { ref, onMounted, watch } from 'vue'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

import Swal from 'sweetalert2'

import { fetchBasins, fetchDeleteBasin, type BasinOverviewRequest } from '@/modules/basin/types/api'
import { BASIN_STATUS_OPTIONS, type BasinViewProps } from '@/modules/basin/types/constants'

import type { BasinStatus, BasinOverview } from '@/modules/basin/types/basin'
import type { SelectOption } from '@/core/types/api_common'

const props = withDefaults(defineProps<BasinViewProps>(), {
  title: 'Water Basin Management',
  description: 'Manage drainage basin data and configurations',
})

const buttonGroup: ButtonGroupItem[] = [
  {
    label: 'Add Basin',
    color: 'primary',
    size: 'md',
    icon: 'plus',
    iconPosition: 'start',
    type: 'button',
    asLink: true,
    to: '/basins/create',
  },
]

const summaryWidgetCardGroup: SummaryWidgetCardItem[] = [
  {
    title: 'Total Basins',
    variant: 'accent',
    // icon: 'location',
    class: 'w-3/12',
    value: 50,
  },
  {
    title: 'Active Project',
    variant: 'info',
    // icon: 'project',
    class: 'w-3/12',
    value: 51,
  },
  {
    title: 'Peak Discharge',
    variant: 'accent',
    // icon: 'water',
    class: 'w-3/12',
    value: 52,
  },
  {
    title: 'Avg Calibration',
    variant: 'warning',
    // icon: 'horizontal-distribute-center',
    class: 'w-3/12',
    value: 53,
  },
]

const statusOptions: SelectOption<BasinStatus | ''>[] = [
  { label: 'All Status', value: '' },
  ...BASIN_STATUS_OPTIONS,
]

const locationOptions: SelectOption<string>[] = [
  { label: 'All Location', value: '' },
  { label: 'Bogor', value: 'bogor' },
  { label: 'Jakarta', value: 'jakarta' },
  { label: 'Bandung', value: 'bandung' },
  { label: 'Surabaya', value: 'surabaya' },
  { label: 'Semarang', value: 'semarang' },
  { label: 'Yogyakarta', value: 'yogyakarta' },
]

const tableHeaders: TableHeader[] = [
  { text: 'Basin Name', key: 'name' },
  { text: 'Area (m²)', key: 'area' },
  { text: 'Location', key: 'location' },
  // { text: 'Avg Rainfall (mm/year)', key: 'avgRainfall' },
  { text: 'Projects', key: 'project' },
  { text: 'Status', key: 'status' },
  { text: 'Last Updated', key: 'lastUpdated' },
  { text: 'Action', key: 'action' },
]

const tableData = ref<BasinOverview[]>([])
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalPages = ref(1)
const totalItems = ref(0)
const isLoading = ref(false)

const request = ref<BasinOverviewRequest>({
  page: 1,
  limit: 10,
  search: '',
  region: '',
  status: undefined,
})

const loadBasins = async () => {
  isLoading.value = true
  try {
    const [data, meta] = await fetchBasins(request.value)

    tableData.value = data

    if (meta) {
      currentPage.value = meta.page
      itemsPerPage.value = meta.perPage
      totalPages.value = meta.totalPages
      totalItems.value = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch basins:', error)
  } finally {
    isLoading.value = false
  }
}

const handleDelete = async (row: BasinOverview) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `Do you really want to delete basin "${row.name}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-primary mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
  })

  if (result.isConfirmed) {
    try {
      await fetchDeleteBasin(row.uid)
      await Swal.fire({
        title: 'Deleted!',
        text: 'Basin has been deleted successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      })
      loadBasins()
    } catch (error) {
      console.error('Failed to delete basin:', error)
      Swal.fire({
        title: 'Error!',
        text: 'Failed to delete basin.',
        icon: 'error',
      })
    }
  }
}

const handlePageChange = (page: number) => {
  request.value.page = page
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => request.value.search,
  () => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      request.value.page = 1
      loadBasins()
    }, 500)
  },
)

watch(
  () => [request.value.region, request.value.status],
  () => {
    request.value.page = 1
    loadBasins()
  },
)

watch(
  () => [request.value.page, request.value.limit],
  () => {
    loadBasins()
  },
)

onMounted(() => {
  loadBasins()
})
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description">
      <template #actions>
        <BaseButton
          v-for="(button, index) in buttonGroup"
          :key="index"
          v-bind="button"
          :as-link="button.asLink"
          :to="button.to"
        />
      </template>
    </PageHeader>

    <!-- Summary Widget Card -->
    <section class="flex gap-2">
      <SummaryWidgetCard
        v-for="(card, index) in summaryWidgetCardGroup"
        :key="index"
        :title="card.title"
        :variant="card.variant"
        :icon="card.icon"
        :class="card.class"
      >
        <template #value>
          <div>{{ card.value }}</div>
        </template>
      </SummaryWidgetCard>
    </section>

    <!-- Search Section -->
    <section class="">
      <TableToolbar
        v-model="request.search"
        search-placeholder="Search Basin..."
        :showing-count="tableData.length"
        :total-count="totalItems"
      >
        <template #filters>
          <LabeledSelect
            v-model="request.status"
            :options="statusOptions"
            :label="'Status'"
            :label-layout="'inline'"
          />
          <LabeledSelect
            v-model="request.region"
            :options="locationOptions"
            :label="'Location'"
            :label-layout="'inline'"
          />
        </template>
      </TableToolbar>
    </section>

    <!-- Table -->
    <section>
      <DataTable
        :headers="tableHeaders"
        :data="tableData"
        show-pagination
        :current-page="currentPage"
        :total-pages="totalPages"
        :items-per-page="itemsPerPage"
        :total-items="totalItems"
        @page-change="handlePageChange"
      >
        <template #cell-project="{ row }">
          <BaseBadge variant="info" :text="row.project + ' Projects'" />
        </template>

        <template #cell-status="{ row }">
          <BaseBadge
            :variant="
              row.status === 'active'
                ? 'primary'
                : row.status === 'inactive'
                  ? 'danger'
                  : 'secondary'
            "
            :text="row.status"
          />
        </template>

        <template #cell-action="{ row }">
          <div class="flex gap-1 items-center">
            <BaseButton
              color="accent"
              icon="eye"
              :icon-size="{ width: 17, height: 20 }"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="View"
              :as-link="true"
              :to="`/basins/${row.uid}`"
            />
            <BaseButton
              color="outline-warning"
              icon="pencil"
              :icon-size="{ width: 17, height: 20 }"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Edit"
              :as-link="true"
              :to="`/basins/${row.uid}/edit`"
            />
            <BaseButton
              color="outline-danger"
              icon="trash"
              :icon-size="{ width: 17, height: 20 }"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Delete"
              @click="handleDelete(row)"
            />
          </div>
        </template>
      </DataTable>
    </section>
  </div>
</template>
