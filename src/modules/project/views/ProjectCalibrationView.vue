<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseSelect from '@/core/components/atoms/BaseSelect.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Calibration & Validation',
  description: 'Compare simulated vs observed discharge and optimize parameters',
})

const projectOptions = [
  { value: 'uuid-1-a', label: 'Project 1' },
  { value: 'uuid-2-a', label: 'Project 2' },
  { value: 'uuid-3-a', label: 'Project 3' },
]

const methodOptions = [
  { value: 'fjMock', label: 'FJ Mock' },
  { value: 'nreca', label: 'NRECA' },
]
const currentYear = new Date().getFullYear()

const yearOptions = Array.from({ length: currentYear - 1999 }, (_, i) => {
  const year = currentYear - i

  return {
    label: year.toString(),
    value: year.toString(),
  }
})

const selectedProject = ref('uuid-1-a')
const selectedMethod = ref('fjMock')
const selectedPeriode = ref('2026')

const tableHeaders = [
  { text: 'Date', key: 'date' },
  { text: 'Parameter Change', key: 'parameterChanged' },
  { text: 'NSE', key: 'nse' },
  { text: 'RMSE', key: 'rmse' },
  { text: 'Status', key: 'status' },
]

const tableData = [
  {
    date: '2026-05-25',
    parameterChanged: 'Initial Run',
    nse: 0,
    rmse: '0 m³/s',
    status: 'current',
  },
  {
    date: '2026-05-24',
    parameterChanged: 'Initial Run',
    nse: 0,
    rmse: '0 m³/s',
    status: 'previous',
  },
  {
    date: '2026-05-23',
    parameterChanged: 'Initial Run',
    nse: 0,
    rmse: '0 m³/s',
    status: 'previous',
  },
]

const getStatusVariant = (status: string) => {
  const statusMap: Record<
    string,
    'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  > = {
    previous: 'secondary',
    current: 'accent',
  }
  return statusMap[status] || 'secondary'
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description" />

    <!-- Filter Section -->
    <section>
      <Card>
        <template #body>
          <div class="flex gap-4 justify-between items-center px-2 py-2">
            <div class="flex flex-col gap-2 w-4/12">
              <label class="text-sm font-bold">Project</label>
              <BaseSelect
                :attributes="{ placeholder: 'All' }"
                :options="projectOptions"
                :option-default="'Select Project'"
                :class-name="'w-full'"
                v-model="selectedProject"
              />
            </div>
            <div class="flex flex-col gap-2 w-4/12">
              <label class="text-sm font-bold">Method</label>
              <BaseSelect
                :attributes="{ placeholder: 'All' }"
                :options="methodOptions"
                :option-default="'Select Method'"
                :class-name="'w-full'"
                v-model="selectedMethod"
              />
            </div>
            <div class="flex flex-col gap-2 w-4/12">
              <label class="text-sm font-bold">Periode</label>
              <BaseSelect
                :attributes="{ placeholder: 'All' }"
                :options="yearOptions"
                :option-default="'Select Periode'"
                :class-name="'w-full'"
                v-model="selectedPeriode"
              />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Project Result Section -->
    <section class="flex gap-3 flex-stretch">
      <!-- NSE -->
      <Card class-name="w-6/12 flex-1 p-4">
        <template #body>
          <div class="flex justify-between">
            <span class="text-gray-400 font-medium">NSE</span>
            <div class="bg-accent text-accent-foreground p-2 rounded">
              <BaseIcon name="polar-chart" />
            </div>
          </div>
          <div class="flex flex-col gap-3">
            <h1>0.89</h1>
            <p class="text-sm font-light">Nash-Sutcliffe Efficiency</p>

            <!-- Progress Track -->
            <div class="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <!-- Progress Fill -->
              <div class="h-full rounded-full bg-primary" :style="{ width: `80%` }" />
            </div>
          </div>
        </template>
      </Card>

      <!-- RMSE -->
      <Card class-name="w-6/12 flex-1 p-4">
        <template #body>
          <div class="flex justify-between">
            <span class="text-gray-400 font-medium">RMSE</span>
            <div class="bg-success/80 text-success-foreground p-2 rounded">
              <BaseIcon name="workflow" />
            </div>
          </div>
          <div class="flex flex-col gap-3">
            <h1>3.2 <span class="text-gray-400 font-medium">m³/s</span></h1>
            <p class="text-sm font-light">Root Mean Square Error</p>
          </div>
        </template>
      </Card>

      <!-- MAE -->
      <Card class-name="w-6/12 flex-1 p-4">
        <template #body>
          <div class="flex justify-between">
            <span class="text-gray-400 font-medium">MAE</span>
            <div class="bg-info/80 text-info-foreground p-2 rounded">
              <BaseIcon name="analyze" />
            </div>
          </div>
          <div class="flex flex-col gap-3">
            <h1>2.8 <span class="text-gray-400 font-medium">m³/s</span></h1>
            <p class="text-sm font-light">Mean Absolute Error</p>
          </div>
        </template>
      </Card>

      <!-- Coefficient of Determination -->
      <Card class-name="w-6/12 flex-1 p-4">
        <template #body>
          <div class="flex justify-between">
            <span class="text-gray-400 font-medium">R²</span>
            <div class="bg-warning/80 text-warning-foreground p-2 rounded">
              <BaseIcon name="report" />
            </div>
          </div>
          <div class="flex flex-col gap-3">
            <h1>0.91</h1>
            <p class="text-sm font-light">Coefficient of Determination</p>
          </div>
        </template>
      </Card>
    </section>

    <!-- Calibration -->
    <section>
      <Card :class-name="'p-2'">
        <template #body>
          <div class="flex flex-col gap-1 mb-4 pb-2 border-b-1 border-gray-200">
            <h1>Parameter Tuning</h1>
            <p class="text-sm font-light">Adjust parameters to improve accuracy</p>
          </div>
          <div class="flex gap-3">
            <div class="w-6/12 p-2">
              <div class="flex flex-col gap-3 mb-3">
                <div class="flex justify-between">
                  <label class="text-sm font-medium">Soil Moisture Capacity</label>
                  <span class="text-sm">200 mm</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="300"
                  class="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
                />
                <div class="flex justify-between text-xs text-slate-500">
                  <span>100</span>
                  <span>300</span>
                </div>
              </div>
              <div class="flex flex-col gap-3 mb-3">
                <div class="flex justify-between">
                  <label class="text-sm font-medium">Infiltration Rate</label>
                  <span class="text-sm">0.45</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  class="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
                />
                <div class="flex justify-between text-xs text-slate-500">
                  <span>0.00</span>
                  <span>1.00</span>
                </div>
              </div>
              <div class="flex flex-col gap-3 mb-3">
                <div class="flex justify-between">
                  <label class="text-sm font-medium">Recession Constant</label>
                  <span class="text-sm">0.55</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  class="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
                />
                <div class="flex justify-between text-xs text-slate-500">
                  <span>0.00</span>
                  <span>1.00</span>
                </div>
              </div>
            </div>
            <div class="w-6/12 bg-muted py-2 px-4 rounded">
              <h5 class="font-bold text-lg mb-3">Calibration Impact</h5>
              <div class="flex justify-between border-b-1 border-gray-300 py-2 mb-2">
                <span class="text-xs text-gray-700">Current NSE</span>
                <span class="font-bold text-sm">0.89</span>
              </div>
              <div class="flex justify-between border-b-1 border-gray-300 py-2 mb-2">
                <span class="text-xs text-gray-700">Predicted NSE</span>
                <span class="font-bold text-sm text-primary">0.89</span>
              </div>
              <div class="flex justify-between border-b-1 border-gray-300 py-2 mb-2">
                <span class="text-xs text-gray-700">Improvement</span>
                <span class="font-bold text-sm text-primary">+3.4 %</span>
              </div>
              <BaseButton
                class-name="w-full mt-6"
                label="Apply Changes"
                size="sm"
                color="primary"
              />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Calibration History -->
    <section>
      <Card :class-name="'p-2'">
        <template #body>
          <div class="flex flex-col gap-1 mb-4 pb-2 border-b-1 border-gray-200">
            <h1>Calibration History</h1>
            <p class="text-sm font-light">Historical calibration records</p>
          </div>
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
        </template>
      </Card>
    </section>
  </div>
</template>
