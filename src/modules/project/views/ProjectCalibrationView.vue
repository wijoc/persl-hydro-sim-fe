<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import ProjectNavigation from '../components/organism/ProjectNavigation.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Calibration & Validation',
  description: 'Compare simulated vs observed discharge and optimize parameters',
})

const route = useRoute()
const projectId = route.params.id as string

// Mock project info — replace with API call using projectId
// `parameters` here are the project's saved defaults, used as the original reference
const project = ref({
  name: 'Upper Basin Analysis',
  basin: 'Citarum',
  method: 'FJ Mock',
  resolution: 'Monthly',
  dataset: 'Ciliwung_Daily-2026',
  period: '01-01-2024 – 31-12-2024',
  parameters: {
    infiltrationCoefficient: 0.5,
    soilMoistureCapacity: 100,
    exposedSurfaceFactor: 0.5,
    runoffCoefficient: 0.5,
    baseflowFactor: 0.5,
    initialSoilMoisture: 100,
    initialGroundwaterStorage: 100,
  },
})

// Editable copy — pre-filled from project defaults, user can override for this calibration run
const parameters = ref({ ...project.value.parameters })

// TO DO : Change this to hardcode element instead using variable, considering performance
const parameterFields = [
  {
    key: 'infiltrationCoefficient',
    label: 'Infiltration Coefficient',
    min: 0,
    max: 1,
    step: 0.01,
    unit: '',
  },
  {
    key: 'soilMoistureCapacity',
    label: 'Soil Moisture Capacity',
    min: 0,
    max: 500,
    step: 1,
    unit: 'mm',
  },
  {
    key: 'exposedSurfaceFactor',
    label: 'Exposed Surface Factor',
    min: 0,
    max: 1,
    step: 0.01,
    unit: '',
  },
  { key: 'runoffCoefficient', label: 'Runoff Coefficient', min: 0, max: 1, step: 0.01, unit: '' },
  { key: 'baseflowFactor', label: 'Baseflow Factor', min: 0, max: 1, step: 0.01, unit: '' },
  {
    key: 'initialSoilMoisture',
    label: 'Initial Soil Moisture',
    min: 0,
    max: 500,
    step: 1,
    unit: 'mm',
  },
  {
    key: 'initialGroundwaterStorage',
    label: 'Initial Groundwater Storage',
    min: 0,
    max: 500,
    step: 1,
    unit: 'mm',
  },
] as const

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
    <ProjectNavigation :target-url="`/projects/${projectId}`" />
    <PageHeader :title="props.title" :description="props.description" />

    <!-- Project Info Section -->
    <section>
      <Card>
        <template #body>
          <div class="px-4 py-3">
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <div class="bg-primary/10 p-1.5 rounded">
                  <BaseIcon name="layer" :size="16" class="text-primary" />
                </div>
                <div>
                  <p class="font-semibold text-sm">{{ project.name }}</p>
                  <p class="text-xs text-gray-400 font-light">Project ID: {{ projectId }}</p>
                </div>
              </div>
              <BaseButton
                label="Edit Project"
                icon="pencil"
                color="outline-secondary"
                size="sm"
                icon-position="start"
                class-name="gap-1"
                as-link
                :to="`/projects/${projectId}/edit`"
              />
            </div>

            <!-- Info Grid -->
            <div class="grid grid-cols-5 gap-3 pt-3 border-t border-gray-100">
              <div class="flex flex-col gap-0.5">
                <p class="text-xs text-gray-400 font-light">Basin</p>
                <div class="flex items-center gap-1">
                  <BaseIcon name="location" :size="13" class="text-gray-500" />
                  <p class="text-sm font-medium">{{ project.basin }}</p>
                </div>
              </div>
              <div class="flex flex-col gap-0.5">
                <p class="text-xs text-gray-400 font-light">Method</p>
                <div class="flex items-center gap-1">
                  <BaseIcon name="pulse" :size="13" class="text-gray-500" />
                  <p class="text-sm font-medium">{{ project.method }}</p>
                </div>
              </div>
              <div class="flex flex-col gap-0.5">
                <p class="text-xs text-gray-400 font-light">Resolution</p>
                <div class="flex items-center gap-1">
                  <BaseIcon name="grid" :size="13" class="text-gray-500" />
                  <p class="text-sm font-medium">{{ project.resolution }}</p>
                </div>
              </div>
              <div class="flex flex-col gap-0.5">
                <p class="text-xs text-gray-400 font-light">Dataset</p>
                <div class="flex items-center gap-1">
                  <BaseIcon name="database" :size="13" class="text-gray-500" />
                  <p class="text-sm font-medium">{{ project.dataset }}</p>
                </div>
              </div>
              <div class="flex flex-col gap-0.5">
                <p class="text-xs text-gray-400 font-light">Period</p>
                <div class="flex items-center gap-1">
                  <BaseIcon name="calendar" :size="13" class="text-gray-500" />
                  <p class="text-sm font-medium">{{ project.period }}</p>
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Parameter Adjustment Section -->
    <section>
      <Card class-name="p-4">
        <template #body>
          <!-- Section Header -->
          <div class="flex items-center justify-between mb-5 pb-3 border-b border-gray-100">
            <div class="flex items-center gap-2">
              <div class="bg-category-7/10 p-1.5 rounded">
                <BaseIcon name="scan" :size="16" class="text-category-7" />
              </div>
              <div>
                <p class="font-semibold text-sm text-gray-800">Parameter Adjustment</p>
                <p class="text-xs text-gray-400 font-light">
                  Override project defaults for this calibration run
                </p>
              </div>
            </div>
            <BaseButton
              label="Run Calibration"
              icon="play"
              color="primary"
              size="sm"
              icon-position="start"
              class-name="gap-1.5"
            />
          </div>

          <!-- Parameter Fields Grid -->
          <div class="grid grid-cols-4 gap-x-6 gap-y-5">
            <div v-for="field in parameterFields" :key="field.key" class="flex flex-col gap-1.5">
              <!-- Label + changed indicator -->
              <div class="flex items-center justify-between">
                <label class="text-xs text-gray-500 font-medium">{{ field.label }}</label>
                <span
                  v-if="parameters[field.key] !== project.parameters[field.key]"
                  class="text-[10px] font-medium text-warning bg-warning/10 px-1.5 py-0.5 rounded"
                  >changed</span
                >
              </div>
              <!-- Input -->
              <div class="flex items-center gap-1.5">
                <input
                  type="number"
                  :min="field.min"
                  :max="field.max"
                  :step="field.step"
                  v-model.number="parameters[field.key]"
                  class="w-full border border-gray-200 rounded px-2.5 py-1.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  :class="{
                    'border-warning/60': parameters[field.key] !== project.parameters[field.key],
                  }"
                />
                <span v-if="field.unit" class="text-xs text-gray-400 whitespace-nowrap">{{
                  field.unit
                }}</span>
              </div>
              <!-- Current value + range hints -->
              <div class="flex justify-between text-xs">
                <span class="text-gray-400"
                  >current:
                  <span class="font-bold text-gray-500"
                    >{{ project.parameters[field.key] }}{{ field.unit }}</span
                  ></span
                >
                <span class="text-gray-300">max {{ field.max }}</span>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Calibration History -->
    <section>
      <Card :class-name="'p-2'">
        <template #body>
          <div class="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
            <div class="flex items-center gap-2">
              <div class="bg-category-3/10 p-1.5 rounded">
                <BaseIcon name="calendar" :size="16" class="text-category-3" />
              </div>
              <div>
                <p class="font-semibold text-sm text-gray-800">Calibration History</p>
                <p class="text-xs text-gray-400 font-light">Historical calibration records</p>
              </div>
            </div>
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
