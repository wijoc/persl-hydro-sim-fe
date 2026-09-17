<script setup lang="ts">
import { computed } from 'vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import DateRangePicker from '@/core/components/molecules/form/DateRangePicker.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'

interface Props {
  datasetId: string
  statusOptions: Array<{ label: string; value: string }>
  basinOptions: Array<{ label: string; value: string }>
  tableHeaders: Array<{ text: string; key: string }>
  tableData: any[]
  dateRange: { start: string; end: string }
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:dateRange', value: { start: string; end: string }): void
}>()

const localDateRange = computed({
  get: () => props.dateRange,
  set: (val) => emit('update:dateRange', val)
})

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
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Search Section -->
    <section>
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
                v-model="localDateRange"
                label="Time Range"
                :label-layout="'stacked'"
                label-class=""
                :attributes="{
                  readonly: true,
                }"
              />
            </div>
            <div class="flex gap-4">
              <BaseButton
                label="Add Row"
                color="outline-secondary"
                icon="plus"
                icon-position="start"
                size="md"
                :as-link="true"
                :to="`/datasets/${datasetId}/input`"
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
  </div>
</template>
