<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

import { useToast } from '@/core/composables/useToast'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import StepperIcon from '@/core/components/molecules/navigation/StepperIcon.vue'

import type { DatasetStep, DatasetForm } from '@/modules/dataset/types/dataset'
import {
  fetchCreateDataset,
  fetchValidateDataset,
  getDatasetApiErrorMessage,
  type DatasetCreateResponse,
} from '@/modules/dataset/types/api'
import DatasetNavigation from '@/modules/dataset/components/organisms/DatasetNavigation.vue'
import DatasetCsvUpload from '@/modules/dataset/components/organisms/DatasetCsvUpload.vue'
import DatasetFormGeneral from '@/modules/dataset/components/organisms/DatasetFormGeneral.vue'
import DatasetFormConfiguration from '@/modules/dataset/components/organisms/DatasetFormConfiguration.vue'
import {
  validateDatasetGeneral,
  validateDatasetConfiguration,
  type DatasetFormErrors,
} from '@/modules/dataset/utils/datasetValidation'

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
  basin: null,
  startYear: '',
  endYear: '',
  resolution: 'daily',
  normalizationMode: 'manual',
  etSource: 'manual',
  file: undefined,
})

const basinStore = useBasinStore()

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

const errors = ref<DatasetFormErrors>({})

const validateStep = (step: number) => {
  if (step === 1) {
    errors.value = validateDatasetGeneral(formData.value)
  } else if (step === 2) {
    errors.value = validateDatasetConfiguration(formData.value)
  } else {
    errors.value = {}
  }
  return Object.keys(errors.value).length === 0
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

/**
 * Automatic mode : validate right after create, so a complete file is queued for normalization
 * without the user pressing Validate. The dataset already exists at this point, so a failed
 * validate (e.g. 422 missing rows) is not a failed create : it opens the dataset with a warning
 * and the user fixes the rows, then validates again from the detail page
 */
const validateCreatedDataset = async (dataset: DatasetCreateResponse) => {
  try {
    const result = await fetchValidateDataset(dataset.uid)
    if (result.status === 'on-queue-normalization') {
      addToast(
        `Dataset "${dataset.name}" created and queued for normalization. It runs in the background.`,
        'success',
        5000,
      )
    } else {
      addToast(`Dataset "${dataset.name}" created and validated.`, 'success', 5000)
    }
  } catch (error) {
    console.error('Failed to validate the new dataset:', error)
    const reason = getDatasetApiErrorMessage(error, 'Validation could not run.')
    addToast(
      `Dataset "${dataset.name}" created, but not queued for normalization. ${reason} Fix the data, then validate again.`,
      'warning',
      8000,
    )
  }
}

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
    if (createdDataset.fileUploaded && formData.value.normalizationMode === 'automatic') {
      await validateCreatedDataset(createdDataset)
    } else if (isDraft.value) {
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
    addToast(
      getDatasetApiErrorMessage(error, 'Failed to create dataset. Please try again.'),
      'danger',
      5000,
    )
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
          <DatasetFormGeneral v-if="currentStep === 1" v-model="formData" v-model:errors="errors" />

          <!-- Step 2: Configuration -->
          <DatasetFormConfiguration v-if="currentStep === 2" v-model="formData" :errors="errors" />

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
