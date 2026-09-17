<script setup lang="ts">
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

interface Props {
  tableHeaders: Array<{ text: string; key: string }>
  tableData: any[]
}

const props = defineProps<Props>()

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
