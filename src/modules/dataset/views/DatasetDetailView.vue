<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import type { SelectOption } from '@/core/types/api_common'
import { ET_SOURCE } from '@/core/types/constant'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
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
} from '@/modules/dataset/types/constants'
import { fetchDataset } from '@/modules/dataset/types/api'
import { mapToDatasetDetail } from '@/modules/dataset/types/mapper'
import DatasetDetailRaw from '@/modules/dataset/components/organisms/DatasetDetailRaw.vue'
import DatasetDetailNormalized from '@/modules/dataset/components/organisms/DatasetDetailNormalized.vue'

const route = useRoute()
const id = (route.params.id as string) || '1'

const dataset = ref<DatasetDetail | null>(null)

const loadDataset = async () => {
  try {
    const data = await fetchDataset(id)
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

interface Props {
  title?: string
  description?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Dataset Time-Series',
  description: "Manage Dataset's Time-Series Data",
})

const pageTitle = computed(() => dataset.value?.name || props.title)

const buttonGroup = [
  {
    label: 'Download Template',
    color: 'outline-secondary',
    size: 'md',
    icon: 'download',
    iconPosition: 'start',
    type: 'button',
  },
  {
    label: 'Upload CSV',
    color: 'primary',
    size: 'md',
    icon: 'upload',
    iconPosition: 'start',
    type: 'button',
    asLink: true,
    to: `/datasets/${id}/upload`,
  },
]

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

const dateRange = ref({ start: '2026-05-01', end: '2026-05-31' })
</script>

<template>
  <div class="dashboard-content">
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
      <template #actions>
        <BaseButton v-for="(button, index) in buttonGroup" :key="index" v-bind="button" />
      </template>
    </PageHeader>

    <!-- Raw Data Section -->
    <section>
      <DatasetDetailRaw
        :dataset-id="id"
        :status-options="timeseriesStatusOptions"
        :basin-options="basinOptions"
        :table-headers="tableHeaders"
        :table-data="timeseriesTableData"
        v-model:date-range="dateRange"
      />
    </section>

    <!-- Normalized Data Section -->
    <section>
      <DatasetDetailNormalized :normalized="dataset?.normalized" />
    </section>
  </div>
</template>
