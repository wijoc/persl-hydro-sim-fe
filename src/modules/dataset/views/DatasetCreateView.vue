<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'

import type { SelectOption } from '@/core/types/api_common'
import type { ValidationRule } from '@/core/utils/validators'
import { ET_SOURCE, NORMALIZATION_MODE } from '@/core/types/constant'
import { validators, validateForm } from '@/core/utils/validators'

import { useToast } from '@/core/composables/useToast'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseYearPicker from '@/core/components/atoms/BaseYearPicker.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import StepperIcon from '@/modules/basin/components/molecules/StepperIcon.vue'

import type { DatasetStep, DatasetForm } from '@/modules/dataset/types/dataset'
import { DATASET_RESOLUTION_OPTIONS } from '@/modules/dataset/types/constants'
import { fetchCreateDataset } from '@/modules/dataset/types/api'
import DatasetNavigation from '@/modules/dataset/components/organisms/DatasetNavigation.vue'
import DatasetCsvUpload from '@/modules/dataset/components/organisms/DatasetCsvUpload.vue'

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

const formData = ref<DatasetForm>({
  name: '',
  basin: null as number | null,
  startYear: '',
  endYear: '',
  resolution: 'daily',
  normalizationMode: 'manual',
  etSource: 'manual',
  file: undefined,
})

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

const resolutionOptions = DATASET_RESOLUTION_OPTIONS

const errors = ref<Partial<Record<keyof DatasetForm, string>>>({})

/** Allowed range for the dataset years */
const MIN_YEAR = 1900
const MAX_YEAR = new Date().getFullYear()

/** Max to x years of data in a dataset,
 * including both start and end year */
const MAX_YEAR_SPAN = 10

/** The end year must be greater or equal to the start year or more than MAX_YEAR_SPAN years after it */
const endYearMin = computed(() => {
  return formData.value.startYear ? Number(formData.value.startYear) : MIN_YEAR
})
const endYearMax = computed(() => {
  if (!formData.value.startYear) {
    return MAX_YEAR
  }
  return Math.min(Number(formData.value.startYear) + MAX_YEAR_SPAN - 1, MAX_YEAR)
})

/** Picking a start year that makes the current end year invalid clears the end year */
const handleStartYearChange = () => {
  errors.value.startYear = undefined
  const endYear = Number(formData.value.endYear)
  if (formData.value.endYear && (endYear < endYearMin.value || endYear > endYearMax.value)) {
    formData.value.endYear = ''
  }
}

const validateStep = (step: number) => {
  let schema: Partial<Record<keyof DatasetForm, ValidationRule[]>> = {}

  if (step === 1) {
    schema = {
      name: [validators.required('Name is required')],
      basin: [validators.required('Basin is required')],
      resolution: [validators.required('Resolution is required')],
      startYear: [validators.required('Start year is required')],
      endYear: [validators.required('End year is required')],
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
    const startYear = Number(formData.value.startYear)
    const endYear = Number(formData.value.endYear)
    if (startYear < MIN_YEAR || startYear > MAX_YEAR) {
      errors.value.startYear = `Pick a year between ${MIN_YEAR} and ${MAX_YEAR}`
      customValid = false
    } else if (endYear < startYear) {
      errors.value.endYear = 'End year cannot be before start year'
      customValid = false
    } else if (endYear - startYear + 1 > MAX_YEAR_SPAN) {
      errors.value.endYear = `A dataset can cover at most ${MAX_YEAR_SPAN} years`
      customValid = false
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

/** Without a time-series file the backend creates the dataset as a draft (no data yet) */
const isDraft = computed(() => !formData.value.file)

const submitLabel = computed(() => {
  if (isSubmitting.value) {
    return 'Saving...'
  }
  return isDraft.value ? 'Save as Draft' : 'Save Dataset'
})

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
      /** The form only asks for years; the dataset covers those whole years */
      startDate: `${formData.value.startYear}-01-01`,
      endDate: `${formData.value.endYear}-12-31`,
      resolution: formData.value.resolution,
      normalizationMode: formData.value.normalizationMode,
      etSource: formData.value.etSource,
      file: formData.value.file,
    })
    /** The toast container lives in App.vue, so the toast stays visible after navigating */
    if (isDraft.value) {
      addToast(
        `Dataset "${createdDataset.name}" saved as draft. Add its time-series data next.`,
        'success',
      )
    } else {
      addToast(`Dataset "${createdDataset.name}" created successfully.`, 'success')
    }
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
              <!-- Year pickers, laid out like the other labeled fields -->
              <div class="relative flex w-full flex-col gap-2">
                <label class="text-sm font-medium text-gray-700">Start Year</label>
                <BaseYearPicker
                  v-model="formData.startYear"
                  :min="MIN_YEAR"
                  :max="MAX_YEAR"
                  :invalid="Boolean(errors.startYear)"
                  @update:model-value="handleStartYearChange"
                />
                <span
                  v-if="errors.startYear"
                  class="absolute -bottom-[18px] left-0 text-[11px] text-destructive leading-tight"
                  >{{ errors.startYear }}</span
                >
              </div>

              <div class="relative flex w-full flex-col gap-2">
                <label class="text-sm font-medium text-gray-700">End Year</label>
                <BaseYearPicker
                  v-model="formData.endYear"
                  :min="endYearMin"
                  :max="endYearMax"
                  :invalid="Boolean(errors.endYear)"
                  @update:model-value="errors.endYear = undefined"
                />
                <span
                  v-if="errors.endYear"
                  class="absolute -bottom-[18px] left-0 text-[11px] text-destructive leading-tight"
                  >{{ errors.endYear }}</span
                >
              </div>
            </div>

            <!-- Tip : why only years can be chosen -->
            <div class="flex gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
              <BaseIcon name="info-circle" class="mt-0.5 shrink-0 text-blue-500" :size="18" />
              <p class="text-sm text-blue-700">
                A dataset covers whole years, from 1 January of the start year to 31 December of the
                end year, up to {{ MAX_YEAR_SPAN }} years.
                <template v-if="formData.startYear && formData.endYear">
                  This dataset will run from
                  <span class="font-semibold">01-01-{{ formData.startYear }}</span> to
                  <span class="font-semibold">31-12-{{ formData.endYear }}</span
                  >.
                </template>
              </p>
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
          <DatasetCsvUpload
            v-if="currentStep === 3"
            v-model="formData.file"
            :resolution="formData.resolution"
            :et-source="formData.etSource"
            :error="errors.file"
            @update:model-value="errors.file = undefined"
          />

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

            <div class="flex items-center gap-3">
              <span v-if="currentStep === 3 && isDraft" class="text-sm text-gray-500">
                No file selected : you can add data later
              </span>
              <BaseButton
                v-if="isDev && currentStep === 1"
                type="button"
                color="accent"
                :label="isFillingTestData ? 'Filling...' : 'Fill test data'"
                :disabled="isFillingTestData"
                :attributes="{ id: 'btn-fill-test-dataset' }"
                @click="fillTestData"
              />
              <div class="min-w-24">
                <BaseButton
                  v-if="currentStep < 3"
                  type="button"
                  color="primary"
                  @click="nextStep"
                  label="Next"
                  class-name="w-full"
                />
                <!-- Outlined for a draft, filled once a file is selected -->
                <BaseButton
                  v-else
                  type="submit"
                  :color="isDraft ? 'outline-primary' : 'primary'"
                  :label="submitLabel"
                  :icon="isDraft ? 'save' : 'check'"
                  icon-position="start"
                  :disabled="isSubmitting"
                  class-name="w-full px-4 gap-1"
                />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </form>
  </div>
</template>
