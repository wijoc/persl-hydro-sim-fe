<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import type { SelectOption } from '@/core/types/api_common'
import type { DatasetDetail } from '@/modules/dataset/types/dataset'
import {
  getStatusVariant,
  getEtSourceVariant,
  DATASET_TIMESERIES_STATUS_OPTIONS,
} from '@/modules/dataset/types/constants'
import { fetchDataset } from '@/modules/dataset/types/api'
import { mapToDatasetDetail } from '@/modules/dataset/types/mapper'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'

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

const summaryWidgetCardGroup = [
  {
    title: 'Total Records',
    variant: 'accent',
    // icon: 'location',
    class: 'w-3/12',
    value: 50,
  },
  {
    title: 'Complete Records',
    variant: 'info',
    // icon: 'project',
    class: 'w-3/12',
    value: 51,
  },
  {
    title: 'Missing Values',
    variant: 'accent',
    // icon: 'water',
    class: 'w-3/12',
    value: 52,
  },
  {
    title: 'Invalid Data',
    variant: 'warning',
    // icon: 'horizontal-distribute-center',
    class: 'w-3/12',
    value: 53,
  },
]

const tableHeaders = [
  { text: 'Date', key: 'date' },
  { text: 'Rainfall', key: 'rainfall' },
  { text: 'ET', key: 'et' },
  { text: 'Temperature', key: 'temperature' },
  { text: 'Observed Discharge', key: 'observedDischarge' },
  { text: 'Status', key: 'status' },
  { text: 'Action', key: 'action' },
]

const timeseriesTableData = computed(() => {
  if (!dataset.value?.timeseries?.length) {
    return []
  }

  return dataset.value.timeseries.map((item) => ({
    uid: item.uid,
    date: item.date,
    rainfall: item.rainfallInMm ?? '-',
    et: item.evapotranspirationInMm ?? '-',
    temperature: '-',
    observedDischarge: item.observedDischargeQ ?? '-',
    status: item.status,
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
