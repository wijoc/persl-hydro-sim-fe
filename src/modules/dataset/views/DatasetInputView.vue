<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

// Mock Dataset Context (In a real app, this would be fetched from an API/Store)
const dataset = ref({
  id: 1,
  name: 'Citarum 1990-2020',
  start_date: '1990-01-01',
  end_date: '2020-12-31',
  input_resolution: 'daily', // 'daily', 'biweekly', 'monthly'
  et_source: 'penman_mod', // 'manual', 'penman_mod'
})

// Options for testing the view
const resolutionOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'biweekly', label: 'Biweekly' },
  { value: 'monthly', label: 'Monthly' },
]

const etSourceOptions = [
  { value: 'manual', label: 'Manual' },
  { value: 'penman_mod', label: 'Penman Mod' },
]

const formData = ref({
  date: '',
  period_index: 1,
  rainy_days: 0,
  rainfall_in_mm: 0,
  observed_discharge: null as number | null,

  // Manual ET
  evapotranspiration_in_mm: null as number | null,

  // Penman Mod
  penman: {
    temperature: {
      mode: 'avg',
      avg: null as number | null,
      min: null as number | null,
      max: null as number | null,
    },
    humidity: {
      mode: 'avg',
      avg: null as number | null,
      min: null as number | null,
      max: null as number | null,
    },
    wind_speed: {
      mode: 'avg',
      avg: null as number | null,
      min: null as number | null,
      max: null as number | null,
    },
    pressure: {
      mode: 'avg',
      avg: null as number | null,
      min: null as number | null,
      max: null as number | null,
    },
    solar_radiation: {
      mode: 'avg',
      avg: null as number | null,
      min: null as number | null,
      max: null as number | null,
    },
  },
})

const isDaily = computed(() => dataset.value.input_resolution === 'daily')
const isBiweekly = computed(() => dataset.value.input_resolution === 'biweekly')
const isMonthly = computed(() => dataset.value.input_resolution === 'monthly')
const isManualET = computed(() => dataset.value.et_source === 'manual')

const periodIndexOptions = [
  { value: 1, label: 'First Half (1-15)' },
  { value: 2, label: 'Second Half (16-End)' },
]

const dateInputType = computed(() => (isMonthly.value ? 'month' : 'date'))

const maxRainyDays = computed(() => {
  if (isDaily.value) return 1
  if (isBiweekly.value) return 16
  return 31
})

// Auto-calculate logic
watch(
  () => formData.value.rainfall_in_mm,
  (newVal) => {
    if (isDaily.value) {
      formData.value.rainy_days = newVal && newVal > 0 ? 1 : 0
    }
  },
)

watch(
  () => dataset.value.input_resolution,
  (newRes) => {
    if (newRes !== 'biweekly') {
      formData.value.period_index = 1
    }
    // Reset rainy days if changing resolution
    formData.value.rainy_days = 0
  },
)

const modeOptions = [
  { value: 'avg', label: 'Average' },
  { value: 'minmax', label: 'Min & Max' },
]

const submitForm = () => {
  // Date formatting based on resolution
  let finalDate = formData.value.date
  if (isMonthly.value && finalDate) {
    // Ensure YYYY-MM-01 format for monthly
    finalDate = `${finalDate}-01`
  }

  const payload = {
    ...formData.value,
    date: finalDate,
  }

  console.log('Submitting Data Point:', payload)
  alert('Data point submitted successfully!')
}

const renderPenmanField = (
  key: keyof typeof formData.value.penman,
  label: string,
  unit: string,
) => {
  const field = formData.value.penman[key]
  return field
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader
      title="Add Time Series Data"
      :description="`Add a new data point for dataset: ${dataset.name}`"
      page-title-class="gap-1"
    />

    <!-- Developer Mock Tools (Remove in production) -->
    <section class="mb-4">
      <Card class-name="bg-blue-50 border-blue-200">
        <template #header>
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-semibold text-blue-800">Developer Testing Tools</h3>
            <BaseBadge text="Mock Data" variant="info" />
          </div>
        </template>
        <template #body>
          <div class="flex w-full gap-4 p-2">
            <LabeledSelect
              label="Simulate Resolution"
              v-model="dataset.input_resolution"
              :options="resolutionOptions"
              wrapper-class="w-full"
              input-class="w-full"
            />
            <LabeledSelect
              label="Simulate ET Source"
              v-model="dataset.et_source"
              :options="etSourceOptions"
              wrapper-class="w-full"
              input-class="w-full"
            />
          </div>
        </template>
      </Card>
    </section>

    <!-- Main Form -->
    <form @submit.prevent="submitForm">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left Column: Core Data -->
        <div class="lg:col-span-5 flex flex-col gap-6">
          <Card class-name="h-full">
            <template #header>
              <h3 class="text-lg font-semibold text-gray-900">Core Measurements</h3>
              <p class="text-sm text-gray-500">Basic time, rainfall and discharge data.</p>
            </template>
            <template #body>
              <div class="flex flex-col gap-5 p-2">
                <!-- Date -->
                <LabeledInput
                  :type="dateInputType"
                  label="Date"
                  v-model="formData.date"
                  required
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{
                    min: isMonthly ? dataset.start_date.substring(0, 7) : dataset.start_date,
                    max: isMonthly ? dataset.end_date.substring(0, 7) : dataset.end_date,
                  }"
                  :description="`Valid range: ${dataset.start_date} to ${dataset.end_date}`"
                />

                <!-- Period Index -->
                <LabeledSelect
                  v-if="isBiweekly"
                  label="Period Index"
                  v-model="formData.period_index"
                  :options="periodIndexOptions"
                  wrapper-class="w-full"
                  input-class="w-full"
                  required
                />
                <div v-else>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Period Index</label>
                  <div
                    class="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-600 text-sm"
                  >
                    {{ isDaily ? '1 (Daily Default)' : '1 (Monthly Default)' }}
                  </div>
                </div>

                <!-- Rainfall -->
                <LabeledInput
                  type="number"
                  label="Rainfall (mm)"
                  v-model.number="formData.rainfall_in_mm"
                  required
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{ step: '0.01', min: '0' }"
                />

                <!-- Rainy Days -->
                <LabeledInput
                  v-if="!isDaily"
                  type="number"
                  label="Rainy Days"
                  v-model.number="formData.rainy_days"
                  required
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{ min: '0', max: maxRainyDays.toString() }"
                  :description="`Number of rainy days in this period (Max ${maxRainyDays})`"
                />
                <div v-else>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Rainy Days</label>
                  <div
                    class="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-600 text-sm"
                  >
                    {{ formData.rainy_days }}
                    <span class="text-xs text-gray-400 ml-1">(Auto-calculated for daily)</span>
                  </div>
                </div>

                <!-- Observed Discharge -->
                <LabeledInput
                  type="number"
                  label="Observed Discharge (m³/s)"
                  v-model.number="formData.observed_discharge"
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{ step: '0.01' }"
                  description="Optional. Used for calibration validation."
                />
              </div>
            </template>
          </Card>
        </div>

        <!-- Right Column: Evapotranspiration -->
        <div class="lg:col-span-7 flex flex-col gap-6">
          <Card class-name="h-full">
            <template #header>
              <h3 class="text-lg font-semibold text-gray-900">Evapotranspiration Data</h3>
              <p class="text-sm text-gray-500">
                {{
                  isManualET
                    ? 'Enter manual ET values.'
                    : 'Enter climatological data for Penman Mod calculation.'
                }}
              </p>
            </template>
            <template #body>
              <div class="p-2">
                <!-- Manual ET -->
                <div v-if="isManualET" class="flex flex-col gap-5">
                  <div class="bg-blue-50 border border-blue-200 rounded-md p-4 mb-2">
                    <p class="text-sm text-blue-800">
                      Dataset is configured to use <strong>Manual</strong> Evapotranspiration
                      source.
                    </p>
                  </div>
                  <LabeledInput
                    type="number"
                    label="Evapotranspiration (mm)"
                    v-model.number="formData.evapotranspiration_in_mm"
                    required
                    wrapper-class="w-full"
                    input-class="w-full"
                    :input-attributes="{ step: '0.01', min: '0' }"
                  />
                </div>

                <!-- Penman Mod -->
                <div v-else class="flex flex-col gap-6">
                  <div class="bg-indigo-50 border border-indigo-200 rounded-md p-4 mb-2">
                    <p class="text-sm text-indigo-800 mb-1">
                      Dataset is configured to use <strong>Penman Mod</strong>.
                    </p>
                    <p class="text-xs text-indigo-600">
                      For each parameter, select whether to input an Average value or Min & Max
                      values.
                    </p>
                  </div>

                  <!-- Temperature -->
                  <div class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">Temperature (°C)</h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman.temperature.mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman.temperature.mode === 'avg'">
                      <LabeledInput
                        type="number"
                        label="Average Temperature"
                        v-model.number="formData.penman.temperature.avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01' }"
                        required
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        label="Min Temperature"
                        v-model.number="formData.penman.temperature.min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01' }"
                        required
                      />
                      <LabeledInput
                        type="number"
                        label="Max Temperature"
                        v-model.number="formData.penman.temperature.max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01' }"
                        required
                      />
                    </div>
                  </div>

                  <!-- Humidity -->
                  <div class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">Humidity (%)</h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman.humidity.mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman.humidity.mode === 'avg'">
                      <LabeledInput
                        type="number"
                        label="Average Humidity"
                        v-model.number="formData.penman.humidity.avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0', max: '100' }"
                        required
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        label="Min Humidity"
                        v-model.number="formData.penman.humidity.min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0', max: '100' }"
                        required
                      />
                      <LabeledInput
                        type="number"
                        label="Max Humidity"
                        v-model.number="formData.penman.humidity.max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0', max: '100' }"
                        required
                      />
                    </div>
                  </div>

                  <!-- Wind Speed -->
                  <div class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">Wind Speed (m/s)</h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman.wind_speed.mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman.wind_speed.mode === 'avg'">
                      <LabeledInput
                        type="number"
                        label="Average Wind Speed"
                        v-model.number="formData.penman.wind_speed.avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        label="Min Wind Speed"
                        v-model.number="formData.penman.wind_speed.min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                      <LabeledInput
                        type="number"
                        label="Max Wind Speed"
                        v-model.number="formData.penman.wind_speed.max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                    </div>
                  </div>

                  <!-- Pressure -->
                  <div class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">Pressure (hPa)</h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman.pressure.mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman.pressure.mode === 'avg'">
                      <LabeledInput
                        type="number"
                        label="Average Pressure"
                        v-model.number="formData.penman.pressure.avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        label="Min Pressure"
                        v-model.number="formData.penman.pressure.min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                      <LabeledInput
                        type="number"
                        label="Max Pressure"
                        v-model.number="formData.penman.pressure.max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                    </div>
                  </div>

                  <!-- Solar Radiation -->
                  <div class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">Solar Radiation (MJ/m²/day)</h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman.solar_radiation.mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman.solar_radiation.mode === 'avg'">
                      <LabeledInput
                        type="number"
                        label="Average Solar Radiation"
                        v-model.number="formData.penman.solar_radiation.avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        label="Min Solar Radiation"
                        v-model.number="formData.penman.solar_radiation.min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                      <LabeledInput
                        type="number"
                        label="Max Solar Radiation"
                        v-model.number="formData.penman.solar_radiation.max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: '0' }"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="flex justify-end gap-3 mt-6">
        <BaseButton type="button" color="secondary" label="Cancel" class-name="w-32 bg-white" />
        <BaseButton type="submit" color="primary" label="Save Data Point" class-name="w-48" />
      </div>
    </form>
  </div>
</template>
