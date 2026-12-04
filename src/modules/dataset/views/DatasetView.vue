<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { isAxiosError } from 'axios'

import type { ButtonGroupItem, SummaryWidgetCardItem, TableHeader } from '@/core/types/type_common'
import type { SelectOption } from '@/core/types/api_common'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import {
  DATASET_STATUS_OPTIONS,
  DATASET_TABLE_HEADERS,
  getStatusVariant,
  getEtSourceVariant,
  getNormalizationModeVariant,
  canValidateDataset,
  canNormalizeDataset,
  getDatasetDeleteBlockedReason,
  formatProjectCount,
  canEditDataset,
  DATASET_EDIT_BLOCKED_MESSAGE,
} from '@/modules/dataset/types/constants'
import {
  fetchDatasets,
  fetchDatasetSummary,
  fetchDeleteDataset,
  getDatasetApiErrorMessage,
  type DatasetFilterRequest,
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

import { useDatasetActions } from '@/modules/dataset/composables/useDatasetActions'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Datasets Management',
  description: 'Manage Dataset to use for simulation',
})

const authStore = useAuthStore()
const hasCreatePermission = computed(() => authStore.hasPermission(PERMISSIONS.datasetCreate))
const hasEditPermission = computed(() => authStore.hasPermission(PERMISSIONS.datasetEdit))
const hasDeletePermission = computed(() => authStore.hasPermission(PERMISSIONS.datasetDelete))

/** The create button needs the create permission */
const buttonGroup = computed<ButtonGroupItem[]>(() => {
  if (!hasCreatePermission.value) {
    return []
  }

  return [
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
})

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

const request = ref<DatasetFilterRequest>({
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

const { busyAction, duplicateDataset, validateDataset, normalizeDataset } = useDatasetActions()

/** For the dataset actions : reload the table and summary, then report the row's new status
 * (undefined if a filter now hides the row) */
const reloadAfterAction = async (uid: string) => {
  await Promise.all([loadDatasets(), loadSummary()])
  return tableData.value.find((item) => item.uid === uid)?.status
}

/** Delete rules (from the API) :
 * - not used by any project, any status except the two below : deleted
 * - used by a project : 409
 * - on-queue-normalization / normalizing : 409
 * - unknown uid : 404
 * The button is disabled for the 409 cases (see getDatasetDeleteBlockedReason). The API can
 * still return a 409 if the dataset changed since the table loaded */
const handleDelete = async (row: DatasetOverview) => {
  if (getDatasetDeleteBlockedReason(row)) {
    return
  }

  const result = await Swal.fire({
    title: 'Delete dataset?',
    text: `Do you really want to delete dataset "${row.name}"? This cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-danger mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
    /** Deleting is destructive, so Cancel gets the focus */
    focusCancel: true,
  })

  if (!result.isConfirmed) {
    return
  }

  try {
    await fetchDeleteDataset(row.uid)
    await Swal.fire({
      title: 'Deleted!',
      text: 'Dataset has been deleted successfully.',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (error) {
    console.error('Failed to delete dataset:', error)

    let title = 'Error!'
    let fallback = 'Failed to delete dataset. Please try again.'

    if (isAxiosError(error) && error.response?.status === 409) {
      title = 'Cannot delete dataset'
      fallback =
        'This dataset is used by a project or is being normalized, so it cannot be deleted.'
    } else if (isAxiosError(error) && error.response?.status === 404) {
      title = 'Dataset not found'
      fallback = 'This dataset no longer exists. It may have already been deleted.'
    }

    /** Prefer the backend's own message (e.g. which project uses the dataset) */
    const message = getDatasetApiErrorMessage(error, fallback)

    Swal.fire({
      title: title,
      text: message,
      icon: 'error',
    })
  }

  /** Reload in every case : the row is gone, or its status changed since the table loaded */
  loadDatasets()
  loadSummary()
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
        <template #cell-name="{ row }">
          <div class="flex flex-col min-w-0">
            <span class="font-medium truncate" :title="row.name">{{ row.name }}</span>
            <span class="text-xs text-gray-500 truncate">{{ row.basin?.name || 'No basin' }}</span>
            <!-- Only shown when used : it's why the dataset can't be deleted -->
            <span v-if="row.projectCount > 0" class="text-xs text-gray-500">
              Used by {{ formatProjectCount(row.projectCount) }}
            </span>
          </div>
        </template>
        <template #cell-status="{ row }">
          <BaseBadge :variant="getStatusVariant(row.status)" :text="row.status" />
        </template>
        <template #cell-timePeriod="{ row }">
          <span class="text-sm">{{ row.dateRange?.start }} - {{ row.dateRange?.end }}</span>
        </template>
        <template #cell-resolution="{ row }">
          <span class="text-sm capitalize">{{ row.resolution }}</span>
        </template>
        <!-- Each badge has a label : ET source and normalization mode can both be "manual" -->
        <template #cell-processing="{ row }">
          <div class="grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1 text-xs">
            <span class="text-gray-500">ET Source</span>
            <div>
              <BaseBadge :variant="getEtSourceVariant(row.etSource)" :text="row.etSource" />
            </div>
            <span class="text-gray-500">Normalization</span>
            <div>
              <BaseBadge
                v-if="row.normalizationMode"
                :variant="getNormalizationModeVariant(row.normalizationMode)"
                :text="row.normalizationMode"
              />
              <span v-else>-</span>
            </div>
          </div>
        </template>

        <template #cell-action="{ row }">
          <TableRowActions
            :view-to="`/datasets/${row.uid}`"
            :edit-to="`/datasets/${row.uid}/edit`"
            :show-edit="hasEditPermission"
            :show-delete="hasDeletePermission"
            :edit-disabled="!canEditDataset(row.status)"
            :edit-title="canEditDataset(row.status) ? 'Edit' : DATASET_EDIT_BLOCKED_MESSAGE"
            :delete-disabled="getDatasetDeleteBlockedReason(row) !== ''"
            :delete-title="getDatasetDeleteBlockedReason(row) || 'Delete'"
            @delete="handleDelete(row)"
          >
            <template #append>
              <BaseButton
                color="outline-secondary"
                icon="copy"
                :icon-size="{ width: 17, height: 20 }"
                class-name="rounded-full px-1.5 py-1 h-fit"
                v-if="hasCreatePermission"
                title="Duplicate"
                :disabled="busyAction !== ''"
                @click="duplicateDataset(row)"
              />
              <BaseButton
                v-if="hasEditPermission && canValidateDataset(row.status)"
                color="outline-success"
                icon="check"
                :icon-size="{ width: 17, height: 20 }"
                class-name="rounded-full px-1.5 py-1 h-fit"
                title="Validate"
                :disabled="busyAction !== ''"
                @click="validateDataset(row, () => reloadAfterAction(row.uid))"
              />
              <BaseButton
                v-if="hasEditPermission && canNormalizeDataset(row.status)"
                color="outline-primary"
                icon="play"
                :icon-size="{ width: 17, height: 20 }"
                class-name="rounded-full px-1.5 py-1 h-fit"
                title="Normalize"
                :disabled="busyAction !== ''"
                @click="normalizeDataset(row, () => reloadAfterAction(row.uid))"
              />
            </template>
          </TableRowActions>
        </template>
      </DataTable>
    </section>
  </div>
</template>
