<script setup lang="ts">
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Datasets Management',
  description: 'Manage Dataset to use for simulation',
})

const buttonGroup = [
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

const summaryWidgetCardGroup = [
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

const statusOptions = [
  { label: 'Ready to use', value: 'normalized' },
  { label: 'Validating', value: 'validating' },
  { label: 'Draft', value: 'draft' },
  { label: 'Pending / Ready to queue', value: 'pending' },
  { label: 'Valid', value: 'valid' },
  { label: 'Invalid', value: 'invalid' },
  { label: 'Normalizing', value: 'normalizing' },
  { label: 'On Queue Validation', value: 'on-queue-validation' },
  { label: 'On Queue Normalization', value: 'on-queue-normalization' },
]

const basinOptions = [
  { label: 'Ciliwung River', value: 'ciliwung' },
  { label: 'Jakarta River', value: 'jakarta' },
  { label: 'Bandung River', value: 'bandung' },
  { label: 'Solo River', value: 'solo' },
  { label: 'Brantas River', value: 'brantas' },
  { label: 'Bengawan River', value: 'bengawan' },
]

const tableHeaders = [
  { text: 'Dataset Name', key: 'name' },
  { text: 'Basin', key: 'basin' },
  { text: 'ET Source', key: 'etSource' },
  { text: 'Time Period', key: 'timePeriod' },
  { text: 'Input Resolution', key: 'resolution' },
  { text: 'Status', key: 'status' },
  { text: 'Action', key: 'action' },
]

const tableData = [
  {
    name: 'DT-001-Ciliwung-2020',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2020 - December 2020',
    resolution: 'daily',
    status: 'on-queue-normalization',
  },
  {
    name: 'DT-001-Ciliwung-2021',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2021 - December 2021',
    resolution: 'daily',
    status: 'pending',
  },
  {
    name: 'DT-001-Ciliwung-2022',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2022 - December 2022',
    resolution: 'daily',
    status: 'valid',
  },
  {
    name: 'DT-001-Ciliwung-2023',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2023 - December 2023',
    resolution: 'daily',
    status: 'invalid',
  },
  {
    name: 'DT-001-Ciliwung-2024',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2024 - December 2024',
    resolution: 'daily',
    status: 'validating',
  },
  {
    name: 'DT-001-Ciliwung-2025',
    basin: 'Ciliwung River',
    etSource: 'penman',
    timePeriod: 'January 2025 - December 2025',
    resolution: 'daily',
    status: 'normalized',
  },
  {
    name: 'DT-001-Ciliwung-2026',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2026 - December 2026',
    resolution: 'daily',
    status: 'normalizing',
  },
  {
    name: 'DT-001-Ciliwung-2027',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2027 - December 2027',
    resolution: 'daily',
    status: 'on-queue-validation',
  },
  {
    name: 'DT-001-Ciliwung-2028',
    basin: 'Ciliwung River',
    etSource: 'manual',
    timePeriod: 'January 2028 - December 2028',
    resolution: 'daily',
    status: 'draft',
  },
]

const getStatusVariant = (status: string) => {
  const statusMap: Record<
    string,
    'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  > = {
    normalized: 'success',
    validating: 'secondary',
    pending: 'secondary',
    valid: 'accent',
    invalid: 'danger',
    normalizing: 'warning',
    'on-queue-validation': 'secondary',
    'on-queue-normalization': 'secondary',
  }
  return statusMap[status.toLowerCase()] || 'secondary'
}

const getEtSourceVariant = (etSource: string) => {
  const etSourceMap: Record<
    string,
    'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  > = {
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
      <TableToolbar search-placeholder="Search Dataset..." :showing-count="6" :total-count="6">
        <template #filters>
          <LabeledSelect
            :options="statusOptions"
            :label="'Status'"
            :label-layout="'inline'"
            :option-default="'All Status'"
          />
          <LabeledSelect
            :options="basinOptions"
            :label="'Basin'"
            :label-layout="'inline'"
            :option-default="'All Basin'"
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
        :current-page="1"
        :total-pages="6"
        :items-per-page="10"
        :total-items="50"
      >
        <template #cell-etSource="{ row }">
          <BaseBadge :variant="getEtSourceVariant(row.etSource)" :text="row.etSource" />
        </template>
        <template #cell-timePeriod="{ row }">
          <span class="text-sm italic">{{ row.timePeriod }}</span>
        </template>
        <template #cell-status="{ row }">
          <BaseBadge :variant="getStatusVariant(row.status)" :text="row.status" />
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
