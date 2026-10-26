<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

import type { ButtonGroupItem, SummaryWidgetCardItem, TableHeader } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import {
  DATASET_STATUS_OPTIONS,
  DATASET_TABLE_HEADERS,
  getStatusVariant,
  getEtSourceVariant,
} from '@/modules/dataset/types/constants'
import {
  fetchDatasets,
  fetchDatasetSummary,
  type DatasetOverviewRequest,
  type DatasetSummaryResponse,
} from '@/modules/dataset/types/api'
import type { DatasetOverview, DatasetStatus } from '@/modules/dataset/types/dataset'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import TableRowActions from '@/core/components/molecules/table/TableRowActions.vue'

import DataTable from '@/core/components/organisms/DataTable.vue'

import Swal from 'sweetalert2'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Datasets Management',
  description: 'Manage Dataset to use for simulation',
})

const buttonGroup: ButtonGroupItem[] = [
  {
    label: 'New Dataset',
    color: 'primary',
    size: 'md',
    icon: 'plus',
    iconPosition: 'start',
    type: 'button',
    asLink: true,
    to: '/datasets/create',
  },
]

const summary = ref<DatasetSummaryResponse | null>(null)

// Show '-' until the summary has loaded (or if it failed)
const summaryWidgetCardGroup = computed<SummaryWidgetCardItem[]>(() => [
  {
    title: 'Total Dataset',
    variant: 'accent',
    class: 'w-3/12',
    value: summary.value?.totalDatasets ?? '-',
  },
  {
    title: 'Ready to use',
    variant: 'info',
    class: 'w-3/12',
    value: summary.value?.totalReadyToUse ?? '-',
  },
  {
    title: 'Validating',
    variant: 'secondary',
    class: 'w-3/12',
    value: summary.value?.totalValidating ?? '-',
  },
  {
    title: 'Normalizing',
    variant: 'accent',
    class: 'w-3/12',
    value: summary.value?.totalNormalizing ?? '-',
  },
])

const statusOptions: SelectOption<DatasetStatus | ''>[] = [
  { label: 'All Status', value: '' },
  ...DATASET_STATUS_OPTIONS,
]

const basinStore = useBasinStore()
const basinOptions = computed<SelectOption<string>[]>(() => [
  { label: 'All Basin', value: '' },
  ...basinStore.options,
])

const loadBasinOptions = async () => {
  try {
    await basinStore.getBasinOptions()
  } catch (error) {
    console.error('Failed to fetch basin options:', error)
  }
}

const tableHeaders: TableHeader[] = DATASET_TABLE_HEADERS

const tableData = ref<DatasetOverview[]>([])
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalPages = ref(1)
const totalItems = ref(0)
const isLoading = ref(false)

const request = ref<DatasetOverviewRequest>({
  page: 1,
  limit: 10,
  search: '',
  status: null,
  basin: '',
})

const loadDatasets = async () => {
  isLoading.value = true
  try {
    const [data, meta] = await fetchDatasets(request.value)
    tableData.value = data

    if (meta) {
      currentPage.value = meta.page
      itemsPerPage.value = meta.perPage
      totalPages.value = meta.totalPages
      totalItems.value = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch datasets:', error)
  } finally {
    isLoading.value = false
  }
}

const loadSummary = async () => {
  try {
    summary.value = await fetchDatasetSummary()
  } catch (error) {
    console.error('Failed to fetch dataset summary:', error)
  }
}

const handleDelete = async (row: DatasetOverview) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `Do you really want to delete dataset "${row.name}"?`,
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

  // if (result.isConfirmed) {
  //   try {
  //     await fetchDeleteDataset(row.uid)
  //     await Swal.fire({
  //       title: 'Deleted!',
  //       text: 'Dataset has been deleted successfully.',
  //       icon: 'success',
  //       timer: 1500,
  //       showConfirmButton: false,
  //     })
  //     loadDatasets()
  //     loadSummary()
  //   } catch (error) {
  //     console.error('Failed to delete dataset:', error)
  //     Swal.fire({
  //       title: 'Error!',
  //       text: 'Failed to delete dataset.',
  //       icon: 'error',
  //     })
  //   }
  // }
}

const handlePageChange = (page: number) => {
  request.value.page = page
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null

const applyFilter = () => {
  if (request.value.page === 1) {
    loadDatasets()
  } else {
    request.value.page = 1
  }
}

/** Watch search input with debounce and cleanup */
watch(
  () => request.value.search,
  (_, __, onCleanup) => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      applyFilter()
    }, 500)

    /** Removing "ghost" request and memory leak
     * says AI, me personally never use this, lol
     */
    onCleanup(() => {
      if (debounceTimer) clearTimeout(debounceTimer)
    })
  },
)

/** Watch status and basin filter */
watch(
  () => [request.value.status, request.value.basin],
  () => {
    applyFilter()
  },
)

/** Watch pagination and limit */
watch(
  () => [request.value.page, request.value.limit],
  () => {
    loadDatasets()
  },
)

onMounted(() => {
  loadBasinOptions()
  loadDatasets()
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
        search-placeholder="Search Dataset..."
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
            v-model="request.basin"
            :options="basinOptions"
            :label="'Basin'"
            :label-layout="'inline'"
          />
          <BaseButton
            label="More Filter"
            color="muted"
            icon="filter"
            icon-position="start"
            size="md"
            class-name="rounded-sm bg-white hover:text-gray-700"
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
        <template #cell-etSource="{ row }">
          <BaseBadge :variant="getEtSourceVariant(row.etSource)" :text="row.etSource" />
        </template>
        <template #cell-timePeriod="{ row }">
          <span class="text-sm italic">{{ row.dateRange?.start }} - {{ row.dateRange?.end }}</span>
        </template>
        <template #cell-status="{ row }">
          <BaseBadge :variant="getStatusVariant(row.status)" :text="row.status" />
        </template>
        <template #cell-basin="{ row }">
          <span v-if="row.basin">{{ row.basin?.name }}</span>
          <span v-else>-</span>
        </template>

        <template #cell-action="{ row }">
          <TableRowActions
            :view-to="`/datasets/${row.uid}`"
            :edit-to="`/datasets/${row.uid}/edit`"
            @delete="handleDelete(row)"
          />
        </template>
      </DataTable>
    </section>
  </div>
</template>
