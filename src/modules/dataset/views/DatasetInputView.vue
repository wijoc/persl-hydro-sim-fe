<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isAxiosError } from 'axios'

import { useToast } from '@/core/composables/useToast'
import { ET_SOURCE } from '@/core/types/constant'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import type { DatasetDetail, DatasetTimeSeries, MetricStats } from '@/modules/dataset/types/dataset'
import type { DatasetTimeseriesInputRequest, PenmanMetricInput } from '@/modules/dataset/types/api'
import {
  fetchDataset,
  fetchInputDatasetRow,
  isDatasetLockedError,
} from '@/modules/dataset/types/api'
import { mapToDatasetDetail } from '@/modules/dataset/types/mapper'
import { DATASET_LOCKED_MESSAGE, isDatasetLocked } from '@/modules/dataset/types/constants'

const route = useRoute()
const router = useRouter()
const { addToast } = useToast()

const datasetId = route.params.id as string
const datasetDetailUrl = `/datasets/${datasetId}`

/** ?date=YYYY-MM-DD opens the form in edit mode for that row. The PUT endpoint
 * is an upsert by date, so saving replaces the row (or fills a missing one) */
const editDate = typeof route.query.date === 'string' ? route.query.date : ''
const isEditMode = editDate !== ''

/** The dataset decides which fields are required (resolution) and which ET block is shown */
const datasetDetail = ref<DatasetDetail | null>(null)
const isLoadingDataset = ref(true)
const loadError = ref('')

const loadDataset = async () => {
  try {
    const data = await fetchDataset(datasetId)
    datasetDetail.value = mapToDatasetDetail(data)
  } catch (error) {
    console.error('Failed to load dataset:', error)
    loadError.value = 'Failed to load the dataset. Please go back and try again.'
  } finally {
    isLoadingDataset.value = false
  }
}


/** Normalization has started : API rejects writes, so the form is disabled */
const isLocked = computed(() => isDatasetLocked(datasetDetail.value?.status))

/** Shape the template uses; filled from the loaded dataset */
const dataset = computed(() => {
  return {
    name: datasetDetail.value?.name ?? '',
    startDate: datasetDetail.value?.dateRange?.start ?? '',
    endDate: datasetDetail.value?.dateRange?.end ?? '',
    inputResolution: datasetDetail.value?.resolution ?? 'daily',
    etSource: datasetDetail.value?.etSource ?? ET_SOURCE.MANUAL,
  }
})

const ET_SOURCE_LABELS: Record<string, string> = {
  [ET_SOURCE.MANUAL]: 'Manual',
  [ET_SOURCE.PENMAN_MOD]: 'Penman Mod',
  [ET_SOURCE.PENMAN_MONTITH]: 'Penman Montith',
}
const etSourceLabel = computed(
  () => ET_SOURCE_LABELS[dataset.value.etSource] ?? dataset.value.etSource,
)

const emptyMetric = (): PenmanMetricInput => {
  return { mode: 'avg', avg: null, min: null, max: null }
}

const formData = ref({
  date: '',
  periodIndex: 1,
  rainyDays: 0,
  rainfallInMm: null as number | null,
  observedDischarge: null as number | null,

  /** Manual ET */
  evapotranspirationInMm: null as number | null,

  /** Penman methods */
  penman: {
    temperature: emptyMetric(),
    humidity: emptyMetric(),
    windSpeed: emptyMetric(),
    pressure: emptyMetric(),
    solarRadiation: emptyMetric(),
    sunlightFraction: emptyMetric(),
    sunshineHours: emptyMetric(),
  },
  windSpeedHeight: null as number | null,
})

/** A stored min / max / avg value back into the form's shape */
const toMetricInput = (metric: MetricStats | null): PenmanMetricInput => {
  if (!metric) {
    return emptyMetric()
  }
  if (metric.avg !== null) {
    return { mode: 'avg', avg: metric.avg, min: null, max: null }
  }
  if (metric.min !== null || metric.max !== null) {
    return { mode: 'min_max', avg: null, min: metric.min, max: metric.max }
  }
  return emptyMetric()
}

/** Radiation is stored as a single number */
const toSingleMetricInput = (value: number | null): PenmanMetricInput => {
  return { mode: 'avg', avg: value, min: null, max: null }
}

const fillFormFromRow = (row: DatasetTimeSeries) => {
  formData.value = {
    /** The API sends "YYYY-MM-DD 00:00:00"; the date input needs YYYY-MM-DD, the month input YYYY-MM */
    date: isMonthly.value ? row.date.slice(0, 7) : row.date.slice(0, 10),
    periodIndex: row.periodIndex ?? 1,
    rainyDays: row.rainyDays ?? 0,
    rainfallInMm: row.rainfallInMm,
    observedDischarge: row.observedDischargeQ,
    evapotranspirationInMm: row.evapotranspirationInMm,
    penman: {
      temperature: toMetricInput(row.temperature),
      humidity: toMetricInput(row.humidity),
      windSpeed: toMetricInput(row.windSpeed),
      pressure: toMetricInput(row.pressure),
      solarRadiation: toSingleMetricInput(row.solarRadiation),
      sunlightFraction: toSingleMetricInput(row.sunlightFraction),
      sunshineHours: toSingleMetricInput(row.sunShineHours),
    },
    windSpeedHeight: row.windSpeedHeight ?? null,
  }
}

onMounted(async () => {
  await loadDataset()
  if (!isEditMode || !datasetDetail.value) {
    return
  }
  const row = datasetDetail.value.timeseries.find((item) => item.date.slice(0, 10) === editDate)
  if (!row) {
    loadError.value = 'This row no longer exists. Please go back and try again.'
    return
  }
  fillFormFromRow(row)
})

/** The min / max / avg fields of a Penman row, shown in this order */
type PenmanMetricKey =
  | 'temperature'
  | 'humidity'
  | 'windSpeed'
  | 'pressure'
  | 'solarRadiation'
  | 'sunlightFraction'
  | 'sunshineHours'

interface PenmanField {
  key: PenmanMetricKey
  label: string
  unit: string
  /** Smallest allowed value, when negative values make no sense */
  min?: string
}

/** Always required for Penman */
const PENMAN_REQUIRED_FIELDS: PenmanField[] = [
  { key: 'temperature', label: 'Temperature', unit: '°C' },
  { key: 'humidity', label: 'Humidity', unit: '%', min: '0' },
  { key: 'windSpeed', label: 'Wind Speed', unit: 'm/s', min: '0' },
  { key: 'pressure', label: 'Pressure', unit: 'kPa', min: '0' },
]

/** Radiation source : at least one of these is required */
const PENMAN_RADIATION_FIELDS: PenmanField[] = [
  { key: 'solarRadiation', label: 'Solar Radiation', unit: 'MJ/m²/day', min: '0' },
  { key: 'sunlightFraction', label: 'Sunlight Fraction', unit: '%', min: '0' },
  { key: 'sunshineHours', label: 'Sunshine Hours', unit: 'h', min: '0' },
]

const isDaily = computed(() => dataset.value.inputResolution === 'daily')
const isBiweekly = computed(() => dataset.value.inputResolution === 'biweekly')
const isMonthly = computed(() => dataset.value.inputResolution === 'monthly')
const isManualET = computed(() => dataset.value.etSource === ET_SOURCE.MANUAL)

/** Daily / biweekly rows need rainfall, and Penman always needs it */
const isRainfallRequired = computed(() => !isMonthly.value || !isManualET.value)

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

// Daily rows : a day with rainfall counts as a rainy day
watch(
  () => formData.value.rainfallInMm,
  (newVal) => {
    if (isDaily.value) {
      formData.value.rainyDays = newVal && newVal > 0 ? 1 : 0
    }
  },
)

const modeOptions = [
  { value: 'avg', label: 'Average' },
  { value: 'min_max', label: 'Min & Max' },
]

/** v-model.number gives '' for a cleared input; the API wants null */
const toNumberOrNull = (value: unknown): number | null => {
  if (value === '' || value === null || value === undefined) {
    return null
  }
  const number = Number(value)
  return Number.isNaN(number) ? null : number
}

/** A metric counts as filled when any of the values for its mode is entered */
const isMetricFilled = (metric: PenmanMetricInput): boolean => {
  if (metric.mode === 'avg') {
    return toNumberOrNull(metric.avg) !== null
  }
  return toNumberOrNull(metric.min) !== null || toNumberOrNull(metric.max) !== null
}

const cleanMetric = (metric: PenmanMetricInput): PenmanMetricInput => {
  return {
    mode: metric.mode,
    avg: metric.mode === 'avg' ? toNumberOrNull(metric.avg) : null,
    min: metric.mode === 'min_max' ? toNumberOrNull(metric.min) : null,
    max: metric.mode === 'min_max' ? toNumberOrNull(metric.max) : null,
  }
}

const buildPayload = (): DatasetTimeseriesInputRequest => {
  const form = formData.value
  const penman = form.penman
  return {
    /** The month input already gives YYYY-MM, which is what monthly datasets need */
    date: form.date,
    periodIndex: isBiweekly.value ? form.periodIndex : 1,
    rainyDays: toNumberOrNull(form.rainyDays) ?? 0,
    rainfallInMm: toNumberOrNull(form.rainfallInMm),
    observedDischarge: toNumberOrNull(form.observedDischarge),
    evapotranspirationInMm: isManualET.value ? toNumberOrNull(form.evapotranspirationInMm) : null,
    penman: isManualET.value
      ? null
      : {
          temperature: cleanMetric(penman.temperature),
          humidity: cleanMetric(penman.humidity),
          windSpeed: cleanMetric(penman.windSpeed),
          pressure: cleanMetric(penman.pressure),
          /** Radiation sources that were left empty are sent as null */
          solarRadiation: isMetricFilled(penman.solarRadiation)
            ? cleanMetric(penman.solarRadiation)
            : null,
          sunlightFraction: isMetricFilled(penman.sunlightFraction)
            ? cleanMetric(penman.sunlightFraction)
            : null,
          sunshineHours: isMetricFilled(penman.sunshineHours)
            ? cleanMetric(penman.sunshineHours)
            : null,
          windSpeedHeight: toNumberOrNull(form.windSpeedHeight),
        },
  }
}

/** Checks one min / max / avg value; returns the problem, or '' when fine */
const validateMetric = (field: PenmanField, metric: PenmanMetricInput): string => {
  if (metric.mode === 'avg' && metric.avg === null) {
    return `Average ${field.label} is required`
  }
  if (metric.mode === 'min_max') {
    if (metric.min === null || metric.max === null) {
      return `Min and max ${field.label} are required`
    }
    if (metric.min > metric.max) {
      return `Min ${field.label} cannot be higher than max`
    }
  }
  return ''
}

/** Same rules as the request format; returns the first problem, or '' when valid */
const validatePayload = (payload: DatasetTimeseriesInputRequest): string => {
  if (!payload.date) {
    return 'Date is required'
  }
  /** Compare as text : YYYY-MM-DD and YYYY-MM both sort correctly as strings */
  const rangeStart = isMonthly.value ? dataset.value.startDate.slice(0, 7) : dataset.value.startDate
  const rangeEnd = isMonthly.value ? dataset.value.endDate.slice(0, 7) : dataset.value.endDate
  if (payload.date < rangeStart || payload.date > rangeEnd) {
    return `Date must be between ${rangeStart} and ${rangeEnd}`
  }
  if (isBiweekly.value && ![1, 2].includes(payload.periodIndex)) {
    return 'Period index must be 1 or 2 for biweekly datasets'
  }
  if (isRainfallRequired.value && payload.rainfallInMm === null) {
    return 'Rainfall is required'
  }
  if (isMonthly.value && payload.observedDischarge === null) {
    return 'Observed discharge is required for monthly datasets'
  }
  if (isManualET.value && payload.evapotranspirationInMm === null) {
    return 'Evapotranspiration is required for manual ET datasets'
  }

  if (payload.penman) {
    const penman = payload.penman
    for (const field of PENMAN_REQUIRED_FIELDS) {
      const problem = validateMetric(field, penman[field.key] as PenmanMetricInput)
      if (problem) {
        return problem
      }
    }

    /** Radiation : at least one source, and every source that was started must be complete */
    let filledRadiationCount = 0
    for (const field of PENMAN_RADIATION_FIELDS) {
      const metric = penman[field.key]
      if (metric) {
        filledRadiationCount++
        const problem = validateMetric(field, metric)
        if (problem) {
          return problem
        }
      }
    }
    if (filledRadiationCount === 0) {
      return 'Fill in at least one of Solar Radiation, Sunlight Fraction or Sunshine Hours'
    }
  }
  return ''
}

/** Prefer the backend's own message */
const getApiErrorMessage = (error: unknown): string => {
  if (isAxiosError(error) && error.response?.data) {
    const data = error.response.data
    if (data.errors) {
      const firstFieldErrors = Object.values(data.errors)[0] as string[] | undefined
      if (firstFieldErrors && firstFieldErrors.length > 0) {
        return firstFieldErrors[0]!
      }
    }
    if (data.message) {
      return data.message
    }
  }
  return 'Failed to save the data point. Please try again.'
}

const isSubmitting = ref(false)

const submitForm = async () => {
  const payload = buildPayload()
  const validationError = validatePayload(payload)
  if (validationError) {
    addToast(validationError, 'danger', 5000)
    return
  }

  try {
    isSubmitting.value = true
    await fetchInputDatasetRow(datasetId, payload)
    /** The toast container lives in App.vue, so the toast stays visible after navigating */
    addToast(`Data point for ${payload.date} ${isEditMode ? 'updated' : 'saved'}.`, 'success')
    router.push(datasetDetailUrl)
  } catch (error) {
    console.error('Failed to save data point:', error)
    if (isDatasetLockedError(error)) {
      addToast(DATASET_LOCKED_MESSAGE, 'danger', 5000)
      await loadDataset()
      return
    }
    addToast(getApiErrorMessage(error), 'danger', 5000)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader
      :title="isEditMode ? 'Edit Time Series Data' : 'Add Time Series Data'"
      :description="
        isEditMode
          ? `Edit the data point for ${formData.date} in dataset: ${dataset.name}`
          : `Add a new data point for dataset: ${dataset.name}`
      "
      page-title-class="gap-1"
    />

    <!-- False while loading, since there is no status yet -->
    <p
      v-if="isLocked"
      class="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700"
    >
      {{ DATASET_LOCKED_MESSAGE }}
    </p>

    <!-- Loading / error state -->
    <Card v-if="isLoadingDataset || loadError" class-name="p-4">
      <template #body>
        <p class="p-2 text-sm" :class="loadError ? 'text-red-600' : 'text-gray-500'">
          {{ loadError || 'Loading dataset...' }}
        </p>
      </template>
    </Card>

    <!-- Main Form -->
    <form v-else @submit.prevent="submitForm">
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
                    min: isMonthly ? dataset.startDate.substring(0, 7) : dataset.startDate,
                    max: isMonthly ? dataset.endDate.substring(0, 7) : dataset.endDate,
                    readonly: isEditMode,
                  }"
                  :hint="
                    isEditMode
                      ? 'The date identifies the row and cannot be changed'
                      : `Valid range: ${dataset.startDate} to ${dataset.endDate}`
                  "
                />

                <!-- Period Index -->
                <LabeledSelect
                  v-if="isBiweekly"
                  label="Period Index"
                  v-model="formData.periodIndex"
                  :options="periodIndexOptions"
                  :disabled="isEditMode"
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
                  v-model.number="formData.rainfallInMm"
                  :required="isRainfallRequired"
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{ step: '0.01', min: '0' }"
                />

                <!-- Rainy Days -->
                <LabeledInput
                  v-if="!isDaily"
                  type="number"
                  label="Rainy Days"
                  v-model.number="formData.rainyDays"
                  required
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{ min: '0', max: maxRainyDays.toString() }"
                  :hint="`Number of rainy days in this period (Max ${maxRainyDays})`"
                />
                <div v-else>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Rainy Days</label>
                  <div
                    class="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-600 text-sm"
                  >
                    {{ formData.rainyDays }}
                    <span class="text-xs text-gray-400 ml-1">(Auto-calculated for daily)</span>
                  </div>
                </div>

                <!-- Observed Discharge -->
                <LabeledInput
                  type="number"
                  label="Observed Discharge (m³/s)"
                  v-model.number="formData.observedDischarge"
                  :required="isMonthly"
                  wrapper-class="w-full"
                  input-class="w-full"
                  :input-attributes="{ step: '0.01' }"
                  :hint="
                    isMonthly
                      ? 'Required for monthly datasets.'
                      : 'Optional. Used for calibration validation.'
                  "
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
                    : `Enter climatological data for ${etSourceLabel} calculation.`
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
                    v-model.number="formData.evapotranspirationInMm"
                    required
                    wrapper-class="w-full"
                    input-class="w-full"
                    :input-attributes="{ step: '0.01', min: '0' }"
                  />
                </div>

                <!-- Penman methods -->
                <div v-else class="flex flex-col gap-6">
                  <div class="bg-indigo-50 border border-indigo-200 rounded-md p-4 mb-2">
                    <p class="text-sm text-indigo-800 mb-1">
                      Dataset is configured to use <strong>{{ etSourceLabel }}</strong
                      >.
                    </p>
                    <p class="text-xs text-indigo-600">
                      For each parameter, select whether to input an Average value or Min & Max
                      values.
                    </p>
                  </div>

                  <!-- Required climate data -->
                  <div
                    v-for="field in PENMAN_REQUIRED_FIELDS"
                    :key="field.key"
                    class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm"
                  >
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">
                        {{ field.label }} ({{ field.unit }})
                      </h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman[field.key].mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman[field.key].mode === 'avg'">
                      <LabeledInput
                        type="number"
                        :label="`Average ${field.label}`"
                        v-model.number="formData.penman[field.key].avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: field.min }"
                        :required="true"
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        :label="`Min ${field.label}`"
                        v-model.number="formData.penman[field.key].min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: field.min }"
                        :required="true"
                      />
                      <LabeledInput
                        type="number"
                        :label="`Max ${field.label}`"
                        v-model.number="formData.penman[field.key].max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: field.min }"
                        :required="true"
                      />
                    </div>
                  </div>

                  <!-- Radiation source : at least one -->
                  <div class="flex flex-col gap-1">
                    <h4 class="font-medium text-gray-900">
                      Radiation <span class="text-destructive">*</span>
                    </h4>
                    <p class="text-xs text-gray-500">
                      Fill in at least one of these. Leave the others empty.
                    </p>
                  </div>
                  <div
                    v-for="field in PENMAN_RADIATION_FIELDS"
                    :key="field.key"
                    class="border border-gray-100 rounded-lg p-4 bg-gray-50/50 shadow-sm"
                  >
                    <div class="flex justify-between items-center mb-4">
                      <h4 class="font-medium text-gray-900">
                        {{ field.label }} ({{ field.unit }})
                      </h4>
                      <div class="flex gap-2">
                        <label
                          v-for="opt in modeOptions"
                          :key="opt.value"
                          class="inline-flex items-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            v-model="formData.penman[field.key].mode"
                            :value="opt.value"
                            class="form-radio h-4 w-4 text-primary"
                          />
                          <span class="ml-2 text-sm text-gray-700">{{ opt.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div v-if="formData.penman[field.key].mode === 'avg'">
                      <LabeledInput
                        type="number"
                        :label="`Average ${field.label}`"
                        v-model.number="formData.penman[field.key].avg"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: field.min }"
                        :required="false"
                      />
                    </div>
                    <div v-else class="grid grid-cols-2 gap-4">
                      <LabeledInput
                        type="number"
                        :label="`Min ${field.label}`"
                        v-model.number="formData.penman[field.key].min"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: field.min }"
                        :required="false"
                      />
                      <LabeledInput
                        type="number"
                        :label="`Max ${field.label}`"
                        v-model.number="formData.penman[field.key].max"
                        input-class="w-full"
                        wrapper-class="w-full"
                        :input-attributes="{ step: '0.01', min: field.min }"
                        :required="false"
                      />
                    </div>
                  </div>

                  <!-- Optional -->
                  <LabeledInput
                    type="number"
                    label="Wind Speed Height (m)"
                    v-model.number="formData.windSpeedHeight"
                    wrapper-class="w-full"
                    input-class="w-full"
                    :input-attributes="{ step: '0.01', min: '0' }"
                    hint="Optional. Height the wind speed was measured at."
                  />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="flex justify-end gap-3 mt-6">
        <BaseButton
          color="secondary"
          label="Cancel"
          class-name="w-32 bg-white"
          :as-link="true"
          :to="datasetDetailUrl"
        />
        <BaseButton
          type="submit"
          color="primary"
          :label="isSubmitting ? 'Saving...' : isEditMode ? 'Update Data Point' : 'Save Data Point'"
          :disabled="isSubmitting || isLocked"
          class-name="w-48"
        />
      </div>
    </form>
  </div>
</template>
