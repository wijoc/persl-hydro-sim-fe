<script setup lang="ts">
import type {
  ButtonGroupItem,
  SummaryWidgetCardItem,
  TableHeader,
  variant,
} from '@/core/types/type_common'
import { ref, computed, onMounted, watch } from 'vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

import { DATASET_STATUS_OPTIONS, DATASET_TABLE_HEADERS } from '@/modules/dataset/types/constants'
import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import type { SelectOption } from '@/core/types/api_common'
import { fetchDatasets, type DatasetOverviewRequest } from '@/modules/dataset/types/api'
import type { DatasetOverview, DatasetStatus } from '@/modules/dataset/types/dataset'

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

const summaryWidgetCardGroup: SummaryWidgetCardItem[] = [
  {
    title: 'Total Dataset',
    variant: 'accent',
    // icon: 'location',
    class: 'w-3/12',
    value: 50,
  },
  {
    title: 'Ready to use',
    variant: 'info',
    // icon: 'project',
    class: 'w-3/12',
    value: 51,
  },
  {
    title: 'Validating',
    variant: 'secondary',
    // icon: 'horizontal-distribute-center',
    class: 'w-3/12',
    value: 53,
  },
  {
    title: 'Normalizing ',
    variant: 'accent',
    // icon: 'water',
    class: 'w-3/12',
    value: 52,
  },
]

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
      loadDatasets()
    }, 500)
  },
)

watch(
  () => [request.value.status, request.value.basin],
  () => {
    request.value.page = 1
    loadDatasets()
  },
)

watch(
  () => [request.value.page, request.value.limit],
  () => {
    loadDatasets()
  },
)

onMounted(() => {
  loadBasinOptions()
  loadDatasets()
})

const getStatusVariant = (status: string) => {
  const statusMap: Record<string, variant> = {
    normalized: 'success',
    validating: 'secondary',
    pending: 'secondary',
    valid: 'accent',
    invalid: 'danger',
    normalizing: 'warning',
    'on-queue-validation': 'secondary',
    'on-queue-normalization': 'secondary',
    'validation-error': 'danger',
    'normalization-error': 'danger',
  }
  return statusMap[status.toLowerCase()] || 'secondary'
}

const getEtSourceVariant = (etSource: string) => {
  const etSourceMap: Record<string, variant> = {
    manual: 'warning',
    penman: 'accent',
  }
  return etSourceMap[etSource] || 'secondary'
}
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
          <div class="flex gap-1 items-center">
            <BaseButton
              color="accent"
              icon="eye"
              :icon-size="{ width: 17, height: 20 }"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="View"
              :as-link="true"
              :to="'/datasets/detail'"
            />
            <BaseButton
              color="outline-warning"
              icon="pencil"
              :icon-size="{ width: 17, height: 20 }"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Edit"
            />
            <BaseButton
              color="outline-danger"
              icon="trash"
              :icon-size="{ width: 17, height: 20 }"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Delete"
            />
          </div>
        </template>
      </DataTable>
    </section>
  </div>
</template>
