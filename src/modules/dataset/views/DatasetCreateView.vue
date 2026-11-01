<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'

import type { EtSource } from '@/core/types/constant'
import type { SelectOption } from '@/core/types/api_common'
import type { ValidationRule } from '@/core/utils/validators'
import { ET_SOURCE, NORMALIZATION_MODE } from '@/core/types/constant'
import { validators, validateForm } from '@/core/utils/validators'

import { useToast } from '@/core/composables/useToast'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import StepperIcon from '@/modules/basin/components/molecules/StepperIcon.vue'

import type { DatasetStep, DatasetForm } from '@/modules/dataset/types/dataset'
import { DATASET_RESOLUTION_OPTIONS } from '@/modules/dataset/types/constants'
import { fetchCreateDataset } from '@/modules/dataset/types/api'
import DatasetNavigation from '@/modules/dataset/components/organisms/DatasetNavigation.vue'

const stepperList = ref<DatasetStep[]>([
  {
    id: 1,
    icon: 'file-detail',
    text: 'General Info',
    size: 32,
    active: true,
  },
  {
    id: 2,
    icon: 'gear',
    text: 'Configuration',
    size: 32,
    active: false,
  },
  {
    id: 3,
    icon: 'upload',
    text: 'Upload CSV',
    size: 32,
    active: false,
  },
])

const currentStep = ref(1)

const fileInput = ref<HTMLInputElement | null>(null)

const formData = ref<DatasetForm>({
  name: '',
  basin: null as number | null,
  startDate: '',
  endDate: '',
  resolution: 'daily',
  normalizationMode: 'manual',
  etSource: 'manual',
  file: undefined,
})

const isDragging = ref(false)

/** Only one CSV file per dataset for now */
const MAX_FILE_SIZE_MB = 10

const openFileDialog = () => {
  fileInput.value?.click()
}

const processFile = (file: File) => {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    addToast('Please upload a CSV file', 'danger')
    return
  }

  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    addToast(`File size cannot exceed ${MAX_FILE_SIZE_MB} MB`, 'danger')
    return
  }

  formData.value.file = file
  errors.value.file = undefined
}

/** Show the selected file size in KB or MB */
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement

  const file = target.files?.[0]
  if (!file) {
    return
  }

  processFile(file)

  // Allows selecting the same file again
  target.value = ''
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = (event: DragEvent) => {
  /** Moving over text or the button inside the box also fires dragleave; ignore it */
  const dropArea = event.currentTarget as HTMLElement
  if (dropArea.contains(event.relatedTarget as Node | null)) {
    return
  }
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()

  isDragging.value = false

  const files = event.dataTransfer?.files
  if (!files || files.length === 0) {
    return
  }

  if (files.length > 1) {
    addToast('Only one file can be uploaded. Please drop a single CSV file.', 'danger')
    return
  }

  processFile(files[0]!)
}

const removeFile = () => {
  formData.value.file = undefined
}

const basinStore = useBasinStore()
const basinOptions = computed<SelectOption<string>[]>(() => [
  { label: 'Select Basin', value: null as any },
  ...basinStore.options,
])

onMounted(async () => {
  try {
    await basinStore.getBasinOptions()
  } catch (error) {
    console.error('Failed to fetch basin options:', error)
  }
})

/** Development only : Vite sets this to false in production builds,
 * so the button and the test data file are both left out of the bundle */
const isDev = import.meta.env.DEV
const isFillingTestData = ref(false)

const fillTestData = async () => {
  if (!import.meta.env.DEV) {
    return
  }
  try {
    isFillingTestData.value = true
    const { createDatasetTestData } = await import('@/modules/dataset/dev/datasetTestData')
    const basins = await basinStore.getBasinOptions()
    formData.value = createDatasetTestData(basins)
    errors.value = {}
  } catch (error) {
    console.error('Failed to fill test data:', error)
    addToast('Failed to fill test data. Is the API running and is there a basin?', 'danger', 5000)
  } finally {
    isFillingTestData.value = false
  }
}

/** Per ET source : its sample file (public/samples/dataset) and what the data must contain.
 * Rules follow the backend upload validation (dataset_timeseries_service.py) */
const ET_SOURCE_UPLOAD_INFO: Record<
  EtSource,
  { label: string; sampleFile: string; requirement: string }
> = {
  [ET_SOURCE.MANUAL]: {
    label: 'Manual',
    sampleFile: 'dataset-sample-manual.csv',
    requirement: 'Every row needs an Evapotranspiration value.',
  },
  [ET_SOURCE.PENMAN_MOD]: {
    label: 'Penman Mod',
    sampleFile: 'dataset-sample-penman-mod.csv',
    requirement:
      'ET is calculated with the Penman Mod method. Every row needs Rainfall, Temperature, Humidity, Wind speed, Pressure and one of Solar Radiation, Sunlight Fraction or Sunshine Hours.',
  },
  [ET_SOURCE.PENMAN_MONTITH]: {
    label: 'Penman Montith',
    sampleFile: 'dataset-sample-penman-monteith.csv',
    requirement:
      'ET is calculated with the Penman Montith method. Every row needs Rainfall, Temperature, Humidity, Wind speed, Pressure and one of Solar Radiation, Sunlight Fraction or Sunshine Hours.',
  },
}

const selectedEtUploadInfo = computed(() => ET_SOURCE_UPLOAD_INFO[formData.value.etSource])
const sampleCsvUrl = computed(
  () => `${import.meta.env.BASE_URL}samples/dataset/${selectedEtUploadInfo.value.sampleFile}`,
)

const resolutionOptions = DATASET_RESOLUTION_OPTIONS

const errors = ref<Partial<Record<keyof DatasetForm, string>>>({})

const validateStep = (step: number) => {
  let schema: Partial<Record<keyof DatasetForm, ValidationRule[]>> = {}

  if (step === 1) {
    schema = {
      name: [validators.required('Name is required')],
      basin: [validators.required('Basin is required')],
      resolution: [validators.required('Resolution is required')],
      startDate: [validators.required('Start date is required')],
      endDate: [validators.required('End date is required')],
    }
  } else if (step === 2) {
    schema = {
      etSource: [validators.required('ET Source is required')],
      normalizationMode: [validators.required('Normalization Mode is required')],
    }
  }
  // else if (step === 3) {
  //   schema = {
  //     file: [validators.required('File is required')],
  //   }
  // }

  const { isValid, errors: formErrors } = validateForm(formData.value, schema)
  errors.value = formErrors

  let customValid = true
  if (step === 1 && isValid) {
    if (formData.value.startDate && formData.value.endDate) {
      if (new Date(formData.value.startDate) > new Date(formData.value.endDate)) {
        errors.value.endDate = 'End date must be after start date'
        customValid = false
      }
    }
  }

  return isValid && customValid
}

const updateStepperState = () => {
  stepperList.value.forEach((step) => {
    step.active = step.id === currentStep.value
    step.completed = (step.id as number) < currentStep.value
  })
}

const { addToast } = useToast()

const showErrorToast = (message: string = 'Please fill in all required fields correctly') => {
  addToast(message, 'danger')
}

const nextStep = () => {
  if (validateStep(currentStep.value)) {
    if (currentStep.value < 3) {
      currentStep.value++
      updateStepperState()
    }
  } else {
    showErrorToast()
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
    updateStepperState()
  }
}

/** The form uses month inputs (YYYY-MM), the API needs full dates */
const firstDayOfMonth = (month: string): string => {
  return `${month}-01`
}

const lastDayOfMonth = (month: string): string => {
  const [year, monthNumber] = month.split('-').map(Number)
  /** Day 0 of the next month is the last day of this month */
  const lastDay = new Date(year!, monthNumber!, 0).getDate()
  return `${month}-${String(lastDay).padStart(2, '0')}`
}

/** Prefer the backend's own message, e.g. "Cannot upload monthly file to daily dataset" */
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
  return 'Failed to create dataset. Please try again.'
}

const router = useRouter()
const isSubmitting = ref(false)

const submitForm = async () => {
  if (!validateStep(currentStep.value)) {
    showErrorToast()
    return
  }

  try {
    isSubmitting.value = true
    const createdDataset = await fetchCreateDataset({
      name: formData.value.name,
      basinId: String(formData.value.basin),
      startDate: firstDayOfMonth(formData.value.startDate),
      endDate: lastDayOfMonth(formData.value.endDate),
      resolution: formData.value.resolution,
      normalizationMode: formData.value.normalizationMode,
      etSource: formData.value.etSource,
      file: formData.value.file,
    })
    /** The toast container lives in App.vue, so the toast stays visible after navigating */
    addToast(`Dataset "${createdDataset.name}" created successfully.`, 'success')
    router.push(`/datasets/${createdDataset.uid}`)
  } catch (error) {
    console.error('Failed to create dataset:', error)
    addToast(getApiErrorMessage(error), 'danger', 5000)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <DatasetNavigation />
    <PageHeader
      title="Create New Dataset"
      description="Follow the form steps to add a new dataset"
      page-title-class="gap-1"
    >
    </PageHeader>

    <!-- Section : Stepper Navigation -->
    <section class="mb-4">
      <Card class-name="">
        <template #body>
          <div class="flex justify-between items-start pl-2 pr-4">
            <template v-for="(stepper, index) in stepperList" :key="stepper.id">
              <StepperIcon v-bind="stepper" :divider="false" />
              <StepperIcon v-if="index !== stepperList.length - 1" :divider="true" />
            </template>
          </div>
        </template>
      </Card>
    </section>

    <!-- Section : Form -->
    <form class="dataset-create-form" @submit.prevent="submitForm">
      <Card class-name="p-2 rounded">
        <template #header>
          <div v-if="currentStep === 1">
            <h3 class="text-lg font-semibold text-gray-900">Step 1: General Information</h3>
            <p class="text-sm text-gray-500">Provide basic details for the dataset.</p>
          </div>
          <div v-if="currentStep === 2">
            <h3 class="text-lg font-semibold text-gray-900">Step 2: Configuration</h3>
            <p class="text-sm text-gray-500">Choose ET source and normalization mode.</p>
          </div>
          <div v-if="currentStep === 3">
            <h3 class="text-lg font-semibold text-gray-900">Step 3: Upload Time-Series Data</h3>
            <p class="text-sm text-gray-500">Upload rainfall and climate data for simulation</p>
          </div>
        </template>
        <template #body>
          <!-- Step 1: General Info -->
          <div v-if="currentStep === 1" class="flex flex-col gap-5">
            <LabeledInput
              label="Name"
              wrapper-class="w-full"
              input-class="w-full"
              v-model="formData.name"
              :error="errors.name"
              required
            />

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LabeledSelect
                label="Select Basin"
                v-model="formData.basin"
                :options="basinOptions"
                option-default="Select Basin"
                labelLayout="stacked"
                wrapper-class="w-full"
                input-class="w-full"
                :error="errors.basin"
              />

              <LabeledSelect
                label="Select Resolution"
                v-model="formData.resolution"
                :options="resolutionOptions"
                option-default="Select Resolution"
                labelLayout="stacked"
                wrapper-class="w-full"
                input-class="w-full"
                :error="errors.resolution"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LabeledInput
                type="month"
                label="Start Date"
                wrapper-class="w-full"
                input-class="w-full"
                v-model="formData.startDate"
                :error="errors.startDate"
              />
              <LabeledInput
                type="month"
                label="End Date"
                wrapper-class="w-full"
                input-class="w-full"
                v-model="formData.endDate"
                :error="errors.endDate"
              />
            </div>
          </div>

          <!-- Step 2: Configuration -->
          <div v-if="currentStep === 2" class="flex flex-col gap-5">
            <div class="relative">
              <label class="text-sm font-medium text-gray-700 block mb-3">Select ET Source</label>
              <div class="flex flex-col gap-3">
                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.etSource === ET_SOURCE.MANUAL
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.etSource = ET_SOURCE.MANUAL"
                >
                  <div class="font-semibold text-base mb-1">Manual</div>
                  <div class="text-sm text-gray-600">
                    Use manually provided Evapotranspiration (ET) data from the dataset.
                  </div>
                </div>

                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.etSource === ET_SOURCE.PENMAN_MOD
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.etSource = ET_SOURCE.PENMAN_MOD"
                >
                  <div class="font-semibold text-base mb-1">Penman Mod</div>
                  <div class="text-sm text-gray-600">
                    Calculate Evapotranspiration automatically using the Penman Mod method.
                  </div>
                </div>
                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.etSource === ET_SOURCE.PENMAN_MONTITH
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.etSource = ET_SOURCE.PENMAN_MONTITH"
                >
                  <div class="font-semibold text-base mb-1">Penman Montith</div>
                  <div class="text-sm text-gray-600">
                    Calculate Evapotranspiration automatically using the Penman Montith method.
                  </div>
                </div>
              </div>
              <span
                v-if="errors.etSource"
                class="absolute -bottom-6 left-0 text-[11px] text-red-500 leading-tight"
              >
                {{ errors.etSource }}
              </span>
            </div>

            <div class="relative">
              <label class="text-sm font-medium text-gray-700 block mb-3">Normalization Mode</label>
              <div class="flex flex-col gap-3">
                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.normalizationMode === NORMALIZATION_MODE.MANUAL
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.normalizationMode = NORMALIZATION_MODE.MANUAL"
                >
                  <div class="font-semibold text-base mb-1">Manual</div>
                  <div class="text-sm text-gray-600">
                    Manually define normalizations for your dataset.
                  </div>
                </div>

                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.normalizationMode === NORMALIZATION_MODE.AUTOMATIC
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.normalizationMode = NORMALIZATION_MODE.AUTOMATIC"
                >
                  <div class="font-semibold text-base mb-1">Automatic</div>
                  <div class="text-sm text-gray-600">
                    Let the system automatically normalize the uploaded data.
                  </div>
                </div>
              </div>
              <span
                v-if="errors.normalizationMode"
                class="absolute -bottom-6 left-0 text-[11px] text-red-500 leading-tight"
              >
                {{ errors.normalizationMode }}
              </span>
            </div>
          </div>

          <!-- Step 3: Upload CSV -->
          <div v-if="currentStep === 3" class="flex flex-col gap-6">
            <!-- Upload Area -->
            <input
              ref="fileInput"
              type="file"
              accept=".csv"
              class="hidden"
              @change="handleFileSelect"
            />

            <div class="relative">
              <div
                @dragover.prevent="handleDragOver"
                @dragleave="handleDragLeave"
                @drop.prevent="handleDrop"
                :class="[
                  'rounded-lg border-2 border-dashed transition-colors',
                  isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white',
                ]"
              >
                <!-- No file yet : the whole area opens the file picker -->
                <div
                  v-if="!formData.file"
                  class="flex cursor-pointer flex-col items-center justify-center px-6 py-12 hover:bg-gray-50"
                  @click="openFileDialog"
                >
                  <BaseIcon name="arrow-to-top" class="mb-4 text-gray-400" :size="48" />

                  <div class="mb-1 text-lg font-medium text-gray-900">
                    {{ isDragging ? 'Drop your CSV file here' : 'Upload a CSV file' }}
                  </div>

                  <div class="mb-6 text-sm text-gray-500">
                    Drag and drop one file here, or click to browse. CSV only, max
                    {{ MAX_FILE_SIZE_MB }} MB.
                  </div>

                  <BaseButton
                    type="button"
                    color="primary"
                    label="Select File"
                    @click.stop="openFileDialog"
                  />
                </div>

                <!-- File selected : show it in place of the drop prompt -->
                <div v-else class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                  <div class="flex min-w-0 flex-1 items-center gap-3">
                    <BaseIcon name="file-detail" class="shrink-0 text-primary" :size="36" />
                    <div class="min-w-0">
                      <div class="truncate font-medium text-gray-900">
                        {{ formData.file.name }}
                      </div>
                      <div class="text-sm text-gray-500">
                        {{ formatFileSize(formData.file.size) }} · Ready to upload
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-4 text-sm">
                    <button
                      id="btn-replace-dataset-file"
                      type="button"
                      class="font-medium text-primary hover:underline"
                      @click="openFileDialog"
                    >
                      Replace
                    </button>
                    <button
                      id="btn-remove-dataset-file"
                      type="button"
                      class="flex items-center gap-1 font-medium text-gray-500 hover:text-red-500"
                      @click="removeFile"
                    >
                      <BaseIcon name="trash" :size="18" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
              <span
                v-if="errors.file"
                class="absolute -bottom-6 left-0 text-[11px] text-red-500 leading-tight"
                >{{ errors.file }}</span
              >
            </div>

            <!-- CSV Format Requirements -->
            <div class="bg-gray-50 rounded-lg p-5">
              <h4 class="font-semibold text-gray-900 mb-3">CSV Format Requirements</h4>
              <ul class="text-sm text-gray-600 space-y-1.5 mb-3">
                <li>• Two header rows: column names, then min / max / avg for grouped columns</li>
                <li>• Date: YYYY-MM-DD, one row per day</li>
                <li>• Period index, Rainy Days (0 or 1), Rainfall: numeric</li>
                <li>• Evapotranspiration: numeric (mm), needed when ET Source is Manual</li>
                <li>
                  • Temperature (°C), Humidity (%), Wind speed (m/s), Pressure (kPa), Solar
                  Radiation (MJ/m2), Sunlight Fraction (%), Sunshine Hours: fill min and max, or
                  avg. Needed when ET Source is Penman
                </li>
                <li>• Windspeed Height (m): numeric</li>
                <li>• Optional: Observed Discharge (m3/s) for calibration validation</li>
                <li>• Empty cells are allowed for values that are not available</li>
              </ul>

              <a
                id="btn-download-dataset-sample"
                :href="sampleCsvUrl"
                :download="selectedEtUploadInfo.sampleFile"
                class="flex w-fit items-center gap-1 text-sm text-primary hover:underline"
              >
                <BaseIcon name="download" :size="18" />
                Download CSV Template ({{ selectedEtUploadInfo.label }})
              </a>
            </div>

            <!-- Resolution Check Info -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <BaseIcon name="info-circle" class="text-blue-500 mt-0.5" :size="20" />
              <div>
                <h4 class="font-semibold text-blue-800 text-sm mb-1">Resolution Check</h4>
                <div class="text-sm text-blue-700">
                  Selected resolution:
                  <span class="font-semibold capitalize">{{ formData.resolution }}</span
                  >. Your data must match or will be aggregated accordingly.
                </div>
                <div class="text-sm text-blue-700">
                  Selected ET Source:
                  <span class="font-semibold">{{ selectedEtUploadInfo.label }}</span
                  >.
                  {{ selectedEtUploadInfo.requirement }}
                </div>
              </div>
            </div>
          </div>

          <!-- Navigation Footer -->
          <div class="flex justify-between items-center mt-8 pt-4 border-t border-gray-100">
            <div class="w-24">
              <BaseButton
                v-if="currentStep > 1"
                type="button"
                color="secondary"
                @click="prevStep"
                label="Back"
                class-name="w-full bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              />
            </div>

            <div class="flex items-center gap-2">
              <BaseButton
                v-if="isDev && currentStep === 1"
                type="button"
                color="accent"
                :label="isFillingTestData ? 'Filling...' : 'Fill test data'"
                :disabled="isFillingTestData"
                :attributes="{ id: 'btn-fill-test-dataset' }"
                @click="fillTestData"
              />
              <div class="w-24">
                <BaseButton
                  v-if="currentStep < 3"
                  type="button"
                  color="primary"
                  @click="nextStep"
                  label="Next"
                  class-name="w-full"
                />
                <BaseButton
                  v-else
                  type="submit"
                  color="primary"
                  :label="isSubmitting ? 'Submitting...' : 'Submit'"
                  :disabled="isSubmitting"
                  class-name="w-full"
                />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </form>
  </div>
</template>
