<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import StepperIcon from '@/modules/basin/components/molecules/StepperIcon.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import DatasetNavigation from '../componenets/organism/DatasetNavigation.vue'

interface DatasetStep {
  id: string | number
  icon: string
  text: string
  size?: number
  active?: boolean
  completed?: boolean
}

interface DatasetForm {
  name: string
  basin: number | null
  startDate: string
  endDate: string
  resolution: string
  normalizationMode: string
  etSource: string
  file: File | null
  fileName: string
}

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
  file: null as File | null,
  fileName: '',
})

const isDragging = ref(false)

const openFileDialog = () => {
  fileInput.value?.click()
}

const processFile = (file: File) => {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    alert('Please upload a CSV file')
    return
  }

  // Optional size validation
  const maxSizeMb = 10

  if (file.size > maxSizeMb * 1024 * 1024) {
    alert(`File size cannot exceed ${maxSizeMb} MB`)
    return
  }

  formData.value.csvFile = file
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement

  if (!target.files?.length) {
    return
  }

  processFile(target.files[0])

  // Allows selecting the same file again
  target.value = ''
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = () => {
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()

  isDragging.value = false

  const files = event.dataTransfer?.files

  if (!files?.length) {
    return
  }

  processFile(files[0])
}

const removeFile = () => {
  formData.value.csvFile = null
}

const basinOptions = [
  { value: 1, label: 'Citarum' },
  { value: 2, label: 'Brantas' },
  { value: 3, label: 'Bengawan Solo' },
]

const resolutionOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'biweekly', label: 'Biweekly' },
  { value: 'monthly', label: 'Monthly' },
]

const updateStepperState = () => {
  stepperList.value.forEach((step) => {
    step.active = step.id === currentStep.value
    step.completed = (step.id as number) < currentStep.value
  })
}

const nextStep = () => {
  if (currentStep.value < 3) {
    currentStep.value++
    updateStepperState()
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
    updateStepperState()
  }
}

const submitForm = () => {
  console.log('Submitting Form Data:', formData.value)
  // TODO: Add actual API call here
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
              />

              <LabeledSelect
                label="Select Resolution"
                v-model="formData.resolution"
                :options="resolutionOptions"
                option-default="Select Resolution"
                labelLayout="stacked"
                wrapper-class="w-full"
                input-class="w-full"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LabeledInput
                type="month"
                label="Start Date"
                wrapper-class="w-full"
                input-class="w-full"
                v-model="formData.startDate"
              />
              <LabeledInput
                type="month"
                label="End Date"
                wrapper-class="w-full"
                input-class="w-full"
                v-model="formData.endDate"
              />
            </div>
          </div>

          <!-- Step 2: Configuration -->
          <div v-if="currentStep === 2" class="flex flex-col gap-5">
            <div>
              <label class="text-sm font-medium text-gray-700 block mb-3">Select ET Source</label>
              <div class="flex flex-col gap-3">
                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.etSource === 'manual'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.etSource = 'manual'"
                >
                  <div class="font-semibold text-base mb-1">Manual</div>
                  <div class="text-sm text-gray-600">
                    Use manually provided Evapotranspiration (ET) data from the dataset.
                  </div>
                </div>

                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.etSource === 'penman_mod'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.etSource = 'penman_mod'"
                >
                  <div class="font-semibold text-base mb-1">Penman Mod</div>
                  <div class="text-sm text-gray-600">
                    Calculate Evapotranspiration automatically using the Penman Mod method.
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label class="text-sm font-medium text-gray-700 block mb-3">Normalization Mode</label>
              <div class="flex flex-col gap-3">
                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.normalizationMode === 'manual'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.normalizationMode = 'manual'"
                >
                  <div class="font-semibold text-base mb-1">Manual</div>
                  <div class="text-sm text-gray-600">
                    Manually define normalizations for your dataset.
                  </div>
                </div>

                <div
                  class="border rounded-md p-4 cursor-pointer transition-colors"
                  :class="
                    formData.normalizationMode === 'automatic'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="formData.normalizationMode = 'automatic'"
                >
                  <div class="font-semibold text-base mb-1">Automatic</div>
                  <div class="text-sm text-gray-600">
                    Let the system automatically normalize the uploaded data.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Upload CSV -->
          <div v-if="currentStep === 3" class="flex flex-col gap-6">
            <!-- Upload Area -->
            <!-- <div
              class="border-2 border-dashed border-gray-300 rounded-lg py-12 px-6 flex flex-col items-center justify-center bg-white hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <BaseIcon name="upload" class="text-gray-400 mb-4" :size="48" />
              <div class="font-medium text-gray-900 text-lg mb-1">Upload CSV File</div>
              <div class="text-sm text-gray-500 mb-6">
                Required columns: Date, Rainfall, ET, Temperature
              </div>
              <BaseButton type="button" color="primary" label="Select File" />
            </div> -->
            <input
              ref="fileInput"
              type="file"
              accept=".csv"
              class="hidden"
              @change="handleFileSelect"
            />

            <div
              @click="openFileDialog"
              @dragover.prevent="handleDragOver"
              @dragleave="handleDragLeave"
              @drop.prevent="handleDrop"
              :class="[
                'border-2 border-dashed rounded-lg py-12 px-6 flex flex-col items-center justify-center transition-colors cursor-pointer',
                isDragging
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white hover:bg-gray-50',
              ]"
            >
              <BaseIcon name="upload" class="text-gray-400 mb-4" :size="48" />

              <div class="font-medium text-gray-900 text-lg mb-1">Upload CSV File</div>

              <div class="text-sm text-gray-500 mb-6">
                Required columns: Date, Rainfall, ET, Temperature
              </div>

              <BaseButton
                type="button"
                color="primary"
                label="Select File"
                @click.stop="openFileDialog"
              />
            </div>

            <!-- CSV Format Requirements -->
            <div class="bg-gray-50 rounded-lg p-5">
              <h4 class="font-semibold text-gray-900 mb-3">CSV Format Requirements</h4>
              <ul class="text-sm text-gray-600 space-y-1.5 mb-3">
                <li>• Date format: YYYY-MM-DD or DD/MM/YYYY</li>
                <li>• Rainfall: numeric (mm)</li>
                <li>• Evapotranspiration (ET): numeric (mm)</li>
                <li>• Temperature: numeric (°C)</li>
                <li>• Optional: Observed discharge for calibration validation</li>
              </ul>

              <BaseButton
                type="button"
                color="accent"
                label="Download CSV Template"
                size="sm"
                icon="download"
                icon-position="start"
                class-name="gap-1"
              />
            </div>

            <!-- Resolution Check Info -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <BaseIcon name="info" class="text-blue-500 mt-0.5" :size="20" />
              <div>
                <h4 class="font-semibold text-blue-800 text-sm mb-1">Resolution Check</h4>
                <div class="text-sm text-blue-700">
                  Selected resolution:
                  <span class="font-semibold capitalize">{{ formData.resolution }}</span
                  >. Your data must match or will be aggregated accordingly.
                </div>
                <div
                  class="text-sm text-blue-700"
                  v-if="formData.etSource.toLowerCase() === 'manual'"
                >
                  Selected ET Source:
                  <span class="font-semibold capitalize">{{ formData.etSource }}</span>
                  . Your data must contain the ET Actual values.
                </div>
                <div
                  class="text-sm text-blue-700"
                  v-if="formData.etSource.toLowerCase() === 'penman_mod'"
                >
                  Selected ET Source:
                  <span class="font-semibold capitalize">{{ formData.etSource }}</span>
                  . Please input data accordingly, ET will be calculated automatically using the
                  Penman Mod method.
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

            <div class="w-24">
              <BaseButton
                v-if="currentStep < 3"
                type="button"
                color="primary"
                @click="nextStep"
                label="Next"
                class-name="w-full"
              />
              <BaseButton v-else type="submit" color="primary" label="Submit" class-name="w-full" />
            </div>
          </div>
        </template>
      </Card>
    </form>
  </div>
</template>
