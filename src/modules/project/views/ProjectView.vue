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
  title: 'Project Management',
  description: 'Manage simulation project and configurations',
})

const buttonGroup = [
  {
    label: 'New Project',
    color: 'primary',
    size: 'md',
    icon: 'plus',
    iconPosition: 'start',
    type: 'button',
    asLink: true,
    to: '/projects/create',
  },
]

const summaryWidgetCardGroup = [
  {
    title: 'Total Project',
    variant: 'accent',
    // icon: 'location',
    class: 'w-3/12',
    value: 50,
  },
  {
    title: 'Active',
    variant: 'info',
    // icon: 'project',
    class: 'w-3/12',
    value: 51,
  },
  {
    title: 'Running Simulation',
    variant: 'accent',
    // icon: 'water',
    class: 'w-3/12',
    value: 52,
  },
  {
    title: 'Draft',
    variant: 'warning',
    // icon: 'horizontal-distribute-center',
    class: 'w-3/12',
    value: 53,
  },
]

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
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
  { text: 'Project Name', key: 'name' },
  { text: 'Basin', key: 'basin' },
  { text: 'Method', key: 'method' },
  { text: 'Resolution', key: 'resolution' },
  { text: 'Status', key: 'status' },
  { text: 'Accuracy', key: 'accuracy' },
  { text: 'Peak Discharge', key: 'peakDischarge' },
  { text: 'Last Run', key: 'lastRun' },
  { text: 'Action', key: 'action' },
]

const tableData = [
  {
    name: 'PN-001',
    basin: 'Ciliwung River',
    method: 'FJ Mock & NRECA',
    resolution: '100 km²',
    status: 'Active',
    accuracy: '80%',
    peakDischarge: '100 m³/s',
    lastRun: '2024-06-25',
  },
]

const getStatusVariant = (status: string) => {
  const statusMap: Record<
    string,
    'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  > = {
    active: 'success',
    draft: 'warning',
    running: 'info',
  }
  return statusMap[status] || 'secondary'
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
      <TableToolbar search-placeholder="Search Project..." :showing-count="6" :total-count="6">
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
              as-link
              :to="`/projects/${row.id}`"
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
