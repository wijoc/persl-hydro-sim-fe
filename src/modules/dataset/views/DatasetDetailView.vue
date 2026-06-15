<script setup lang="ts">
import { readonly, ref } from 'vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import DateRangePicker from '@/core/components/molecules/form/DateRangePicker.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import Card from '@/core/components/molecules/display/Card.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Dataset Time-Series',
  description: "Manage Dataset's Time-Series Data",
})

const id = 'dataset-uuid-1'
const dataset = {
  id: 'dataset-uuid-1',
  name: 'Citarum 1990-2020',
  startDate: '1990-01-01',
  endDate: '2020-12-31',
  inputResolution: 'daily', // 'daily', 'biweekly', 'monthly'
  etSource: 'penman_mod', // 'manual', 'penman_mod'
}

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
    to: `/datasets/${dataset.id}/upload`,
  },
]

const statusOptions = [
  { label: 'Valid', value: 'valid' },
  { label: 'Invalid', value: 'invalid' },
  { label: 'Missing', value: 'missing' },
  { label: 'Pending', value: 'pending' },
]

const basinOptions = [
  { label: 'Ciliwung River', value: 'ciliwung' },
  { label: 'Jakarta River', value: 'jakarta' },
  { label: 'Bandung River', value: 'bandung' },
  { label: 'Solo River', value: 'solo' },
  { label: 'Brantas River', value: 'brantas' },
  { label: 'Bengawan River', value: 'bengawan' },
]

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

const tableData = [
  {
    date: '2026-05-25',
    rainfall: 125.5,
    et: 4.2,
    temperature: 26.5,
    observedDischarge: 85.3,
    status: 'valid',
  },
  {
    date: '2026-05-26',
    rainfall: 125.5,
    et: 4.2,
    temperature: 26.5,
    observedDischarge: 85.3,
    status: 'valid',
  },
  {
    date: '2026-05-27',
    rainfall: 125.5,
    et: 4.2,
    temperature: 26.5,
    observedDischarge: 85.3,
    status: 'invalid',
  },
  {
    date: '2026-05-28',
    rainfall: 125.5,
    et: 4.2,
    temperature: 26.5,
    observedDischarge: 85.3,
    status: 'pending',
  },
]

const monthlyAggregation = [
  {
    title: 'January 2026',
    variant: 'secondary',
    class: 'w-3/12',
    data: {
      totalRainfall: 983,
      avgRainfall: 50,
      avgET: 4.2,
      avgTemperature: 26.5,
      avgObservedDischarge: 85.3,
    },
  },
  {
    title: 'February 2026',
    variant: 'secondary',
    class: 'w-3/12',
    data: {
      totalRainfall: 983,
      avgRainfall: 50,
      avgET: 4.2,
      avgTemperature: 26.5,
      avgObservedDischarge: 85.3,
    },
  },
]

const getStatusVariant = (status: string) => {
  const statusMap: Record<
    string,
    'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  > = {
    valid: 'success',
    invalid: 'danger',
    missing: 'warning',
    pending: 'secondary',
  }
  return statusMap[status] || 'secondary'
}

const dateRange = ref({ start: '2026-05-01', end: '2026-05-31' })
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description">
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

    <!-- Search Section -->
    <section class="">
      <Card>
        <template #body>
          <div class="flex gap-1 justify-between items-center px-4 py-3 py-2">
            <div class="flex gap-4">
              <LabeledSelect
                :options="statusOptions"
                :label="'Status'"
                :label-layout="'stacked'"
                :option-default="'All Status'"
                :readonly="true"
              />
              <LabeledSelect
                :options="basinOptions"
                :label="'Basin'"
                :label-layout="'stacked'"
                :option-default="'All Basin'"
                :readonly="true"
              />
              <DateRangePicker
                v-model="dateRange"
                label="Time Range"
                :label-layout="'stacked'"
                label-class=""
                :attributes="{
                  readonly: true,
                }"
              />
              <!-- <div class="flex flex-col gap-2">
                <label class="text-sm font-bold">Status</label>
                <BaseSelect :attributes="{ placeholder: 'All' }" :option-default="'All Status'" />
              </div>
              <div class="flex flex-col gap-2">
                <label class="text-sm font-bold">Basin</label>
                <BaseSelect :attributes="{ placeholder: 'All' }" :option-default="'All Basin'" />
              </div>
              <div class="flex flex-col gap-2">
                <label class="text-sm font-bold">Time Range</label>
                <DateRangePicker v-model="dateRange" />
              </div> -->
            </div>
            <div class="flex gap-4">
              <BaseButton
                label="Add Row"
                color="outline-secondary"
                icon="plus"
                icon-position="start"
                size="md"
                :as-link="true"
                :to="`/datasets/${props.id}/input`"
              />
              <BaseButton
                label="Save Changes"
                color="primary"
                icon="save"
                icon-position="start"
                size="md"
              />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Table -->
    <section>
      <DataTable
        :headers="tableHeaders"
        :data="tableData"
        show-pagination
        :current-page="1"
        :total-pages="6"
        :items-per-page="10"
        :total-items="50"
      >
        <template #cell-status="{ row }">
          <BaseBadge :variant="getStatusVariant(row.status)" :text="row.status" />
        </template>

        <template #cell-action="{ row }">
          <div class="flex gap-1 items-center">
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

    <!-- Monthly Aggregation -->
    <Card>
      <template #body>
        <h3>Monthly Aggregation</h3>
        <span class="text-sm font-normal">Monthly Aggregation based on selected range data</span>
        <div class="flex gap-2 mt-2">
          <!-- Card -->
          <Card v-for="(item, index) in monthlyAggregation" :key="index" :class-name="item.class">
            <template #body>
              <div class="flex flex-col divide-y-2 divide-gray-200">
                <h5 class="pb-3">{{ item.title }}</h5>
                <div class="flex flex-col pt-3 font-light text-sm text-gray-500 w-full">
                  <div class="flex justify-between">
                    <span>Total Rainfall: </span>
                    <span class="font-medium">{{ item.data.totalRainfall }} mm</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Avg. Rainfall: </span>
                    <span class="font-medium">{{ item.data.avgRainfall }} mm</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Avg. ET: </span>
                    <span class="font-medium">{{ item.data.avgET }} mm</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Avg. Temperature: </span>
                    <span class="font-medium">{{ item.data.avgTemperature }} C</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Avg. Observed Discharge: </span>
                    <span class="font-medium">{{ item.data.avgObservedDischarge }} m3/s</span>
                  </div>
                </div>
              </div>
            </template>
          </Card>
        </div>
      </template>
    </Card>
  </div>
</template>
