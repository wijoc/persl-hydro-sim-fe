<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseSearchSelect from '@/core/components/atoms/BaseSearchSelect.vue'
import LabeledCheckbox from '@/core/components/molecules/form/LabeledCheckbox.vue'
import LabeledRadio from '@/core/components/molecules/form/LabeledRadio.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Report Generation',
  description: 'Configure and export simulation reports',
})

const basinOptions = [
  { label: 'Ciliwung River', value: 'ciliwung' },
  { label: 'Jakarta River', value: 'jakarta' },
  { label: 'Bandung River', value: 'bandung' },
  { label: 'Solo River', value: 'solo' },
  { label: 'Brantas River', value: 'brantas' },
  { label: 'Bengawan River', value: 'bengawan' },
]

const projectOptions = [
  { label: 'Option 1', value: 'option1' },
  { label: 'Option 2', value: 'option2' },
  { label: 'Option 3', value: 'option3' },
]

const selectedProject = ref('')
const repostConfiguration = {
  includeSummary: ref(false),
  includeParameters: ref(false),
  includeDischargeChart: ref(false),
  includeComparisonChart: ref(false),
  includeCalibrationResults: ref(false),
  includeGisMaps: ref(false),
  includeRawData: ref(false),
  format: ref('pdf'),
}

let reportHistory = [
  {
    name: 'Report Name',
    date: '12/12/2022',
    format: 'PDF',
    size: '2.4 MB',
    url: 'google.com',
  },
  {
    name: 'Report Name',
    date: '12/12/2022',
    format: 'PDF',
    size: '2.4 MB',
    url: 'google.com',
  },
  {
    name: 'Report Name',
    date: '12/12/2022',
    format: 'PDF',
    size: '2.4 MB',
    url: 'google.com',
  },
  {
    name: 'Report Name',
    date: '12/12/2022',
    format: 'PDF',
    size: '2.4 MB',
    url: 'google.com',
  },
]

const formatDate = (date: string) => {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description" />

    <!-- Filter Section -->
    <section>
      <Card>
        <template #body>
          <div class="flex gap-3 w-full">
            <LabeledSelect
              label="Basin"
              :options="basinOptions"
              :option-default="'Select Basin'"
              :label-layout="'stacked'"
              :wrapper-class="'w-4/12'"
              :input-class="'w-full'"
            />
            <div class="flex flex-col gap-2 w-8/12">
              <label class="text-sm font-medium text-gray-700">Project</label>
              <BaseSearchSelect
                v-model="selectedProject"
                :options="projectOptions"
                placeholder="Search project..."
                :class-name="'w-full'"
              />
            </div>
          </div>
          <LabeledInput
            label="Report Name"
            type="text"
            wrapper-class="w-full mt-2"
            input-class="w-full"
            :input-attributes="{
              id: 'report-name',
              placeholder: 'Report Name',
            }"
          />
        </template>
      </Card>
    </section>

    <!-- Report Section -->
    <section class="flex gap-2">
      <Card class-name="flex-1 w-4/12">
        <template #body>
          <h3 class="mb-3">Report Sections</h3>

          <div
            class="flex flex-col gap-1 divide-y-1 divide-gray-100 px-2 pb-3 mb-3 border-b-1 border-gray-300"
          >
            <!-- Summary -->
            <LabeledCheckbox
              id="input-checkbox-summary"
              label="Summary"
              description="Executive summary and key metrics"
              v-model="includeSummary"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />

            <!-- Parameters -->
            <LabeledCheckbox
              id="input-checkbox-parameters"
              label="Parameters"
              description="Simulation parameters and configuration"
              v-model="includeParameters"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />

            <!-- Discharge Chart -->
            <LabeledCheckbox
              id="input-checkbox-discharge-chart"
              label="Discharge Chart"
              description="Main discharge time series chart"
              v-model="includeDischargeChart"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />

            <!-- Comparison Chart -->
            <LabeledCheckbox
              id="input-checkbox-comparison-chart"
              label="Comparison Chart"
              description="Method comparison (if applicable)"
              v-model="includeComparisonChart"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />

            <!-- Calibration Results -->
            <LabeledCheckbox
              id="input-checkbox-calibration-results"
              label="Calibration Results"
              description="Calibration and Validation Results"
              v-model="includeCalibrationResults"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />

            <!-- GIS Maps -->
            <LabeledCheckbox
              id="input-checkbox-gis-maps"
              label="GIS Maps"
              description="GIS map and spatial analysis"
              v-model="includeGisMaps"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />

            <!-- Raw Data -->
            <LabeledCheckbox
              id="input-checkbox-raw-data"
              label="Raw Data"
              description="Raw simulation data"
              v-model="includeRawData"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />
          </div>

          <h3 class="mb-3">Report Format</h3>

          <div class="flex flex-col gap-1 divide-y-1 divide-gray-100 px-2 pb-3">
            <!-- PDF -->
            <LabeledRadio
              id="input-radio-pdf"
              name="reportFormat"
              value="pdf"
              label="PDF"
              description="Portable Document Format"
              v-model="repostConfiguration.format"
              :wrapper-class="'gap-3 pb-2'"
              :radio-class="'w-4'"
            />

            <!-- CSV -->
            <LabeledRadio
              id="input-radio-csv"
              name="reportFormat"
              value="csv"
              label="CSV"
              description="Comma-Separated Values"
              v-model="repostConfiguration.format"
              :wrapper-class="'gap-3 pb-2'"
              :radio-class="'w-4'"
            />
          </div>
        </template>
      </Card>
      <Card class-name="flex-1 w-8/12">
        <template #body>
          <h3 class="mb-3">Report Preview</h3>

          <div class="p-5 h-120 overflow-y-auto bg-gray-100 border-1 border-gray-300 rounded-xl">
            <div class="bg-white px-10 pt-8 pb-3 min-h-full w-full rounded-lg">
              <!-- PDF Header -->
              <div
                class="flex flex-col gap-1 justify-center items-center border-b-1 border-gray-200 pb-3 mb-3"
              >
                <h1 class="text-xl font-bold">Hydrology Simulation Report</h1>
                <h3 class="font-medium">Project Name</h3>
                <span class="text-xs font-light">Generated on d F Y</span>
              </div>

              <!-- PDF Summary -->
              <div class="pb-3 mb-3 border-b-1 border-gray-200">
                <h2 class="font-medium text-md mb-2">Executive Summary</h2>
                <p class="text-sm font-light">
                  Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod. Lorem
                  ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod. Lorem ipsum
                  dolor sit amet consectetur adipisicing elit. Quisquam, quod. Lorem ipsum dolor sit
                  amet consectetur adipisicing elit. Quisquam, quod.
                </p>
              </div>

              <!-- PDF Parameters -->
              <div class="pb-3 mb-3 border-b-1 border-gray-200">
                <h2 class="font-medium text-md mb-2">Simulation Parameter</h2>
                <ol class="text-sm font-light">
                  <li>Method : HEC-HMS</li>
                  <li>Area : 120 km2</li>
                  <li>Runoff Coefficient : 0.8</li>
                  <li>Resolution :</li>
                  <li>Periode :</li>
                </ol>
              </div>

              <!-- PDF Discharge Chart -->
              <div class="pb-3 mb-3 border-b-1 border-gray-200">
                <h2 class="font-medium text-md mb-2">Discharge Chart</h2>
                <div class="h-40 w-full bg-gray-100 flex items-center justify-center">
                  Discharge Chart Placeholder
                </div>
              </div>

              <!-- PDF Comparison Chart -->
              <div class="pb-3 mb-3">
                <h2 class="font-medium text-md mb-2">Comparison Chart</h2>
                <div class="h-40 w-full bg-gray-100 flex items-center justify-center">
                  Comparison Chart Placeholder
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Action Section -->
    <section class="flex">
      <Card class-name="flex-1">
        <template #body>
          <div class="w-full flex items-center justify-between px-3 py-2">
            <div class="flex flex-col gap-1">
              <h2 class="font-medium">Ready to Export?</h2>
              <span class="text-sm font-light"
                >Your report is configured and ready for download.</span
              >
            </div>
            <div class="flex gap-2 justify-end">
              <BaseButton :label="'Generate Report'" :icon="'download'" :variant="'primary'" />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- History Section -->
    <section class="flex">
      <Card class-name="flex-1">
        <template #body>
          <div class="w-full flex flex-col px-3">
            <h2 class="font-medium mb-3 pb-3 border-b-1 border-gray-200">Report History</h2>
            <div
              class="w-full flex flex-col border-b-1 border-gray-200 pb-3 mb-3 items-center"
              v-for="(history, index) in reportHistory"
              :key="index"
            >
              <div class="w-full flex justify-between items-center">
                <div class="flex gap-2 items-center">
                  <div class="p-1.5 bg-accent border-1 border-primary rounded-lg">
                    <BaseIcon name="file-report" width="24" height="24" class-name="text-primary" />
                  </div>
                  <div class="flex flex-col gap-1">
                    <h5 class="font-medium text-sm">{{ history.name }}</h5>
                    <span class="text-xs"
                      >{{ history.date }} • {{ history.format }} • {{ history.size }}
                    </span>
                  </div>
                </div>
                <BaseButton
                  :label="'Download'"
                  :icon="'download'"
                  :color="'outline-primary'"
                  size="sm"
                  class-name="gap-2"
                  :attributes="{ 'data-url': history?.url }"
                />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
