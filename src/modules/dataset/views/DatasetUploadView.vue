<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import DatasetNavigation from '../components/organisms/DatasetNavigation.vue'

interface UploadedFile {
  file: File
  name: string
  sizeKb: number
}

const route = useRoute()
const id = route.params.id as string

// Mock dataset context – replace with store/API fetch in production
const dataset = ref({
  id,
  name: 'Citarum 1990-2020',
  resolution: 'daily',
  etSource: 'manual',
})

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const uploadedFile = ref<UploadedFile | null>(null)
const uploadError = ref<string | null>(null)

const isEtManual = computed(() => dataset.value.etSource.toLowerCase() === 'manual')
const isEtPenmanMod = computed(() => dataset.value.etSource.toLowerCase() === 'penman_mod')

const dropZoneClass = computed(() => [
  'border-2 border-dashed rounded-lg py-12 px-6 flex flex-col items-center justify-center transition-colors cursor-pointer',
  isDragging.value
    ? 'border-blue-500 bg-blue-50'
    : uploadedFile.value
      ? 'border-green-400 bg-green-50'
      : 'border-gray-300 bg-white hover:bg-gray-50',
])

const openFileDialog = () => {
  fileInput.value?.click()
}

const processFile = (file: File) => {
  uploadError.value = null

  if (!file.name.toLowerCase().endsWith('.csv')) {
    uploadError.value = 'Only CSV files are accepted. Please select a valid file.'
    return
  }

  const maxSizeMb = 10

  if (file.size > maxSizeMb * 1024 * 1024) {
    uploadError.value = `File size cannot exceed ${maxSizeMb} MB.`
    return
  }

  uploadedFile.value = {
    file,
    name: file.name,
    sizeKb: Math.round(file.size / 1024),
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement

  if (!target.files?.length) return

  processFile(target.files[0])

  // Allow re-selecting the same file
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

  if (!files?.length) return

  processFile(files[0])
}

const removeFile = () => {
  uploadedFile.value = null
  uploadError.value = null
}

const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (!uploadedFile.value) {
    uploadError.value = 'Please select a CSV file before uploading.'
    return
  }

  isSubmitting.value = true

  try {
    // TODO: Replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1200))
    console.log('Uploading file for dataset:', id, uploadedFile.value.file)
    alert('File uploaded successfully!')
  } finally {
    isSubmitting.value = false
  }
}

const downloadTemplate = () => {
  // TODO: Replace with actual template URL / API endpoint
  console.log('Downloading CSV template for dataset:', id)
}
</script>

<template>
  <div class="dashboard-content">
    <DatasetNavigation />
    <PageHeader
      title="Upload CSV Data"
      :description="`Upload time-series data for: ${dataset.name}`"
      page-title-class="gap-1"
    />

    <section>
      <form @submit.prevent="handleSubmit" class="flex flex-col gap-6">
        <!-- Upload Card -->
        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">Upload Time-Series Data</h3>
            <p class="text-sm text-gray-500">Upload rainfall and climate data for simulation</p>
          </template>

          <template #body>
            <div class="flex flex-col gap-6">
              <!-- Hidden file input -->
              <input
                ref="fileInput"
                type="file"
                accept=".csv"
                class="hidden"
                @change="handleFileSelect"
              />

              <!-- Drop Zone: No file selected -->
              <div
                v-if="!uploadedFile"
                :class="dropZoneClass"
                @click="openFileDialog"
                @dragover.prevent="handleDragOver"
                @dragleave="handleDragLeave"
                @drop.prevent="handleDrop"
              >
                <BaseIcon name="upload" class="text-gray-400 mb-4" :size="48" />

                <div class="font-medium text-gray-900 text-lg mb-1">Upload CSV File</div>

                <div class="text-sm text-gray-500 mb-6">
                  Drag & drop a CSV file here, or click to browse
                </div>

                <div class="text-xs text-gray-400 mb-6">
                  Required columns: Date, Rainfall, ET, Temperature
                </div>

                <BaseButton
                  type="button"
                  color="primary"
                  label="Select File"
                  @click.stop="openFileDialog"
                />
              </div>

              <!-- Drop Zone: File selected -->
              <div
                v-else
                class="border-2 border-green-400 bg-green-50 rounded-lg py-8 px-6 flex flex-col items-center justify-center gap-3"
              >
                <BaseIcon name="check-circle" class="text-green-500" :size="48" />

                <div class="font-medium text-gray-900 text-lg">File Ready to Upload</div>

                <div
                  class="flex items-center gap-2 bg-white border border-green-200 rounded-md px-4 py-2 shadow-sm"
                >
                  <BaseIcon name="file" class="text-green-600" :size="20" />
                  <span class="text-sm font-medium text-gray-800">{{ uploadedFile.name }}</span>
                  <span class="text-xs text-gray-400 ml-1">({{ uploadedFile.sizeKb }} KB)</span>
                </div>

                <div class="flex gap-3 mt-1">
                  <BaseButton
                    type="button"
                    color="outline-secondary"
                    label="Change File"
                    icon="refresh"
                    icon-position="start"
                    size="sm"
                    @click="openFileDialog"
                  />
                  <BaseButton
                    type="button"
                    color="outline-danger"
                    label="Remove"
                    icon="trash"
                    icon-position="start"
                    size="sm"
                    @click="removeFile"
                  />
                </div>
              </div>

              <!-- Upload Error -->
              <div
                v-if="uploadError"
                class="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3"
              >
                <BaseIcon name="alert-circle" class="text-red-500 mt-0.5 shrink-0" :size="20" />
                <div class="text-sm text-red-700">{{ uploadError }}</div>
              </div>

              <!-- CSV Format Requirements -->
              <div class="bg-gray-50 rounded-lg p-5">
                <h4 class="font-semibold text-gray-900 mb-3">CSV Format Requirements</h4>
                <ul class="text-sm text-gray-600 space-y-1.5 mb-4">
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
                  @click="downloadTemplate"
                />
              </div>

              <!-- Resolution Check Info -->
              <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                <BaseIcon name="info" class="text-blue-500 mt-0.5 shrink-0" :size="20" />
                <div>
                  <h4 class="font-semibold text-blue-800 text-sm mb-1">Resolution Check</h4>
                  <div class="text-sm text-blue-700">
                    Selected resolution:
                    <span class="font-semibold capitalize">{{ dataset.resolution }}</span
                    >. Your data must match or will be aggregated accordingly.
                  </div>
                  <div class="text-sm text-blue-700 mt-1" v-if="isEtManual">
                    Selected ET Source:
                    <span class="font-semibold capitalize">{{ dataset.etSource }}</span
                    >. Your data must contain the ET Actual values.
                  </div>
                  <div class="text-sm text-blue-700 mt-1" v-if="isEtPenmanMod">
                    Selected ET Source:
                    <span class="font-semibold capitalize">{{ dataset.etSource }}</span
                    >. Please input data accordingly, ET will be calculated automatically using the
                    Penman Mod method.
                  </div>
                </div>
              </div>

              <!-- Form Actions -->
              <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <BaseButton
                  type="button"
                  color="secondary"
                  label="Cancel"
                  class-name="w-28 bg-white"
                  :as-link="true"
                  :to="`/datasets/${id}`"
                />
                <BaseButton
                  type="submit"
                  color="primary"
                  label="Upload File"
                  icon="upload"
                  icon-position="start"
                  class-name="w-36"
                  :disabled="!uploadedFile || isSubmitting"
                />
              </div>
            </div>
          </template>
        </Card>
      </form>
    </section>
  </div>
</template>
