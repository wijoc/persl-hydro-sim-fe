<script setup lang="ts">
import type { ButtonGroupItem, TableHeader, SummaryWidgetCardItem } from '@/core/types/type_common'
import { ref, computed, onMounted, watch } from 'vue'

import type { SelectOption } from '@/core/types/api_common'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import TableRowActions from '@/core/components/molecules/table/TableRowActions.vue'

import Swal from 'sweetalert2'

import {
  fetchBasins,
  fetchBasinSummary,
  fetchDeleteBasin,
  type BasinOverviewRequest,
  type BasinSummaryResponse,
} from '@/modules/basin/types/api'
import {
  BASIN_STATUS_OPTIONS,
  getBasinStatusVariant,
  type BasinViewProps,
} from '@/modules/basin/types/constants'

import type { BasinStatus, BasinOverview } from '@/modules/basin/types/basin'
import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

const props = withDefaults(defineProps<BasinViewProps>(), {
  title: 'Water Basin Management',
  description: 'Manage drainage basin data and configurations',
})

const authStore = useAuthStore()
const canCreateBasin = computed(() => authStore.hasPermission(PERMISSIONS.basinCreate))
const canEditBasin = computed(() => authStore.hasPermission(PERMISSIONS.basinEdit))
const canDeleteBasin = computed(() => authStore.hasPermission(PERMISSIONS.basinDelete))

/** The create button needs the create permission */
const buttonGroup = computed<ButtonGroupItem[]>(() => {
  if (!canCreateBasin.value) {
    return []
  }

  return [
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
})

const summary = ref<BasinSummaryResponse | null>(null)

// Show '-' until the summary has loaded (or if it failed)
const summaryWidgetCardGroup = computed<SummaryWidgetCardItem[]>(() => [
  {
    title: 'Total Basins',
    variant: 'accent',
    class: 'w-3/12',
    value: summary.value?.totalBasin ?? '-',
  },
  {
    title: 'Active',
    variant: 'info',
    class: 'w-3/12',
    value: summary.value?.totalActive ?? '-',
  },
  {
    title: 'Inactive / Draft',
    variant: 'warning',
    class: 'w-3/12',
    value: summary.value?.totalInactive ?? '-',
  },
  {
    title: 'Used in Projects',
    variant: 'accent',
    class: 'w-3/12',
    value: summary.value?.totalBasinWithProject ?? '-',
  },
])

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
  { text: 'Area (km²)', key: 'area' },
  { text: 'Location', key: 'location' },
  // { text: 'Avg Rainfall (mm/year)', key: 'avgRainfall' },
  { text: 'Projects', key: 'project' },
  { text: 'Status', key: 'status' },
  { text: 'Last Updated', key: 'lastUpdated' },
  { text: 'Action', key: 'action' },
]

const basinStore = useBasinStore()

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

const loadSummary = async () => {
  try {
    summary.value = await fetchBasinSummary()
  } catch (error) {
    console.error('Failed to fetch basin summary:', error)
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
      basinStore.invalidateCache(row.uid)
      await Swal.fire({
        title: 'Deleted!',
        text: 'Basin has been deleted successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      })
      loadBasins()
      loadSummary()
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
  loadSummary()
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
          <BaseBadge :variant="getBasinStatusVariant(row.status)" :text="row.status" />
        </template>

        <template #cell-action="{ row }">
          <TableRowActions
            :view-to="`/basins/${row.uid}`"
            :edit-to="`/basins/${row.uid}/edit`"
            :show-edit="canEditBasin"
            :show-delete="canDeleteBasin"
            @delete="handleDelete(row)"
          />
        </template>
      </DataTable>
    </section>
  </div>
</template>
