<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import Swal from 'sweetalert2'

import { useToast } from '@/core/composables/useToast'

import type { SelectOption } from '@/core/types/api_common'
import { ET_SOURCE } from '@/core/types/constant'

import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import type {
  ClimateItem,
  DatasetDetail,
  DatasetTimeSeries,
  MetricStats,
} from '@/modules/dataset/types/dataset'
import {
  getStatusVariant,
  getEtSourceVariant,
  DATASET_TIMESERIES_STATUS_OPTIONS,
  DATASET_LOCKED_MESSAGE,
  isDatasetLocked,
  canValidateDataset,
  canNormalizeDataset,
  canEditDataset,
  DATASET_EDIT_BLOCKED_MESSAGE,
} from '@/modules/dataset/types/constants'
import {
  fetchDataset,
  fetchDeleteDatasetTimeseries,
  isDatasetLockedError,
} from '@/modules/dataset/types/api'
import { mapToDatasetDetail } from '@/modules/dataset/types/mapper'
import DatasetDetailRaw from '@/modules/dataset/components/organisms/DatasetDetailRaw.vue'
import DatasetDetailNormalized from '@/modules/dataset/components/organisms/DatasetDetailNormalized.vue'
import { useDatasetActions } from '@/modules/dataset/composables/useDatasetActions'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

import DatasetNavigation from '@/modules/dataset/components/organisms/DatasetNavigation.vue'

const route = useRoute()
const authStore = useAuthStore()
const hasCreatePermission = computed(() => authStore.hasPermission(PERMISSIONS.datasetCreate))
const hasEditPermission = computed(() => authStore.hasPermission(PERMISSIONS.datasetEdit))

/** Computed, not read once : duplicating navigates to another dataset on this same page */
const id = computed(() => route.params.id as string)

const dataset = ref<DatasetDetail | null>(null)
const { addToast } = useToast()

const loadDataset = async () => {
  try {
    const data = await fetchDataset(id.value)
    if (data) {
      dataset.value = mapToDatasetDetail(data)
      // console.log(dataset)
      // console.log(dataset.value)
    }
  } catch (error) {
    console.error('Failed to load dataset detail:', error)
  }
}

onMounted(() => {
  loadBasinOptions()
  loadDataset()
})

/** Vue reuses this page when going from one dataset to another, so reload on id change */
watch(id, () => {
  dataset.value = null
  loadDataset()
})

const { busyAction, duplicateDataset, validateDataset, normalizeDataset } = useDatasetActions()

/** For the dataset actions : reload, then report the new status */
const reloadDataset = async () => {
  await loadDataset()
  return dataset.value?.status
}

interface Props {
  title?: string
  description?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Dataset Time-Series',
  description: "Manage Dataset's Time-Series Data",
})

const pageTitle = computed(() => dataset.value?.name || props.title)

/** Time-series can't be added or uploaded once normalization has started,
 * so the table's add / upload buttons are hidden and a notice explains why */
const isLocked = computed(() => isDatasetLocked(dataset.value?.status))

/** Only once the dataset has loaded, so the add / upload buttons don't flash and then vanish */
const canEditTimeseries = computed(() => {
  return hasEditPermission.value && dataset.value !== null && !isLocked.value
})

const timeseriesStatusOptions = DATASET_TIMESERIES_STATUS_OPTIONS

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

/** Manual datasets carry ET directly; Penman datasets carry the climate data ET is calculated from */
const isPenmanDataset = computed(() => {
  return dataset.value?.etSource !== undefined && dataset.value.etSource !== ET_SOURCE.MANUAL
})

const tableHeaders = [
  { text: 'Date', key: 'date' },
  { text: 'Rainfall (mm)', key: 'rainfall' },
  { text: 'ET (mm)', key: 'et' },
  { text: 'Observed Discharge (m³/s)', key: 'observedDischarge' },
  { text: 'Status', key: 'status' },
  { text: 'Action', key: 'action' },
]

const isEmpty = (value: unknown): boolean => {
  return value === null || value === undefined || value === ''
}

/** Main value of a min / max / avg column : the average, or the middle of min and max */
const metricValue = (metric: MetricStats | null): string => {
  if (!metric) {
    return '-'
  }
  if (!isEmpty(metric.avg)) {
    return String(metric.avg)
  }
  if (!isEmpty(metric.min) && !isEmpty(metric.max)) {
    return ((Number(metric.min) + Number(metric.max)) / 2).toFixed(2)
  }
  return '-'
}

/** Small line under the value, only when the file gave min and max */
const metricRange = (metric: MetricStats | null): string => {
  if (!metric || isEmpty(metric.min) || isEmpty(metric.max)) {
    return ''
  }
  return `${metric.min} – ${metric.max}`
}

/** A single value column (no min / max), e.g. solar radiation */
const singleItem = (label: string, unit: string, value: number | null): ClimateItem => {
  return { label, unit, value: isEmpty(value) ? '-' : String(value), range: '' }
}

const metricItem = (label: string, unit: string, metric: MetricStats | null): ClimateItem => {
  return { label, unit, value: metricValue(metric), range: metricRange(metric) }
}

/** Climate data of a row, for any ET source. Always the same tiles in the same order,
 * so rows are easy to compare; values that were not provided show "-" */
const climateItems = (item: DatasetTimeSeries): ClimateItem[] => {
  return [
    metricItem('Temperature', '°C', item.temperature),
    metricItem('Humidity', '%', item.humidity),
    metricItem('Wind Speed', 'm/s', item.windSpeed),
    metricItem('Pressure', 'kPa', item.pressure),
    singleItem('Solar Radiation', 'MJ/m²', item.solarRadiation),
    singleItem('Sunlight Fraction', '%', item.sunlightFraction),
    singleItem('Sunshine Hours', 'h', item.sunShineHours),
  ]
}

const timeseriesTableData = computed(() => {
  if (!dataset.value?.timeseries?.length) {
    return []
  }

  return dataset.value.timeseries.map((item) => ({
    uid: item.uid,
    date: item.date,
    rainfall: item.rainfallInMm ?? '-',
    /** Penman datasets have no raw ET; it is calculated during normalization */
    et: isPenmanDataset.value ? 'Calculated' : (item.evapotranspirationInMm ?? '-'),
    isEtCalculated: isPenmanDataset.value,
    observedDischarge: item.observedDischargeQ ?? '-',
    status: item.status,
    climate: climateItems(item),
    rainfallInMm: item.rainfallInMm,
    evapotranspirationInMm: item.evapotranspirationInMm,
    observedDischargeQ: item.observedDischargeQ,
  }))
})

/** The backend updates the dataset status after each write, so reload afterwards */
const handleDeleteRow = async (row: { uid: string; date: string }) => {
  /** The API sends "YYYY-MM-DD 00:00:00" */
  const date = row.date.slice(0, 10)
  const result = await Swal.fire({
    title: 'Delete this row?',
    text: `The data for ${date} will be removed from this dataset.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-danger mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
  })
  if (!result.isConfirmed) {
    return
  }

  try {
    await fetchDeleteDatasetTimeseries(id.value, row.uid)
    addToast(`Data for ${date} deleted.`, 'success')
  } catch (error) {
    console.error('Failed to delete row:', error)
    if (isDatasetLockedError(error)) {
      addToast(DATASET_LOCKED_MESSAGE, 'danger', 5000)
    } else {
      addToast('Failed to delete the row. Please try again.', 'danger', 5000)
    }
  }
  await loadDataset()
}

const dateRange = ref({ start: '2026-05-01', end: '2026-05-31' })
</script>

<template>
  <div class="dashboard-content">
    <DatasetNavigation />

    <PageHeader :title="pageTitle" :description="dataset ? undefined : props.description">
      <template v-if="dataset" #meta>
        <div class="flex items-center gap-2 mt-1">
          <BaseBadge :variant="getStatusVariant(dataset.status)" :text="dataset.status" />
          <BaseBadge :variant="getEtSourceVariant(dataset.etSource)" :text="dataset.etSource" />
          <span class="text-sm text-gray-600"
            >{{ dataset.basin?.name }} — Tahun
            <span class="font-bold italic">{{ dataset.dateRange?.year }}</span></span
          >
        </div>
      </template>
      <template v-if="dataset" #actions>
        <!-- Edit : disabled once normalization is queued, running or done -->
        <BaseButton
          v-if="hasEditPermission"
          label="Edit"
          color="outline-secondary"
          size="md"
          icon="edit"
          icon-position="start"
          :as-link="canEditDataset(dataset.status)"
          :to="`/datasets/${dataset.uid}/edit`"
          :disabled="!canEditDataset(dataset.status)"
          :title="canEditDataset(dataset.status) ? 'Edit' : DATASET_EDIT_BLOCKED_MESSAGE"
        />
        <!-- Duplicate : any status, it's how a locked dataset gets changed -->
        <BaseButton
          v-if="hasCreatePermission"
          :label="busyAction === 'duplicate' ? 'Duplicating...' : 'Duplicate'"
          color="outline-secondary"
          size="md"
          icon="copy"
          icon-position="start"
          :disabled="busyAction !== ''"
          @click="duplicateDataset(dataset)"
        />
        <BaseButton
          v-if="hasEditPermission && canValidateDataset(dataset.status)"
          :label="busyAction === 'validate' ? 'Validating...' : 'Validate'"
          color="primary"
          size="md"
          icon="check"
          icon-position="start"
          :disabled="busyAction !== ''"
          @click="validateDataset(dataset, reloadDataset)"
        />
        <BaseButton
          v-if="hasEditPermission && canNormalizeDataset(dataset.status)"
          :label="busyAction === 'normalize' ? 'Starting...' : 'Normalize'"
          color="primary"
          size="md"
          icon="play"
          icon-position="start"
          :disabled="busyAction !== ''"
          @click="normalizeDataset(dataset, reloadDataset)"
        />
      </template>
    </PageHeader>

    <p
      v-if="isLocked"
      class="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700"
    >
      {{ DATASET_LOCKED_MESSAGE }}
    </p>

    <!-- Raw Data Section -->
    <section>
      <DatasetDetailRaw
        :dataset-id="id"
        :can-edit="canEditTimeseries"
        :status-options="timeseriesStatusOptions"
        :basin-options="basinOptions"
        :table-headers="tableHeaders"
        :table-data="timeseriesTableData"
        v-model:date-range="dateRange"
        @delete="handleDeleteRow"
      />
    </section>

    <!-- Normalized Data Section -->
    <section>
      <DatasetDetailNormalized :normalized="dataset?.normalized" />
    </section>
  </div>
</template>
