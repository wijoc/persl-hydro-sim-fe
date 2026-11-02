<script setup lang="ts">
import { ref, computed } from 'vue'

import type { EtSource } from '@/core/types/constant'
import { ET_SOURCE } from '@/core/types/constant'
import { useToast } from '@/core/composables/useToast'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

/**
 * CSV upload area for a dataset's time-series : one file only, with the format
 * requirements and the sample file for the dataset's ET source.
 * Used by the create dataset form (step 3) and the upload page.
 */
interface Props {
  /** The selected file (v-model) */
  modelValue?: File
  resolution: string
  etSource: EtSource
  /** Validation message shown under the drop area */
  error?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [file: File | undefined]
}>()

const { addToast } = useToast()

const MAX_FILE_SIZE_MB = 10

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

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

  emit('update:modelValue', file)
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
  emit('update:modelValue', undefined)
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

/** Falls back to Manual if the dataset has an ET source this page does not know */
const selectedEtUploadInfo = computed(
  () => ET_SOURCE_UPLOAD_INFO[props.etSource] ?? ET_SOURCE_UPLOAD_INFO[ET_SOURCE.MANUAL],
)
const sampleCsvUrl = computed(
  () => `${import.meta.env.BASE_URL}samples/dataset/${selectedEtUploadInfo.value.sampleFile}`,
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Upload Area -->
    <input ref="fileInput" type="file" accept=".csv" class="hidden" @change="handleFileSelect" />

    <div class="relative">
      <div
        @dragover.prevent="handleDragOver"
        @dragleave="handleDragLeave"
        @drop.prevent="handleDrop"
        :class="[
          'rounded-lg border-2 border-dashed transition-colors',
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : error
              ? 'border-red-400 bg-white'
              : 'border-gray-300 bg-white',
        ]"
      >
        <!-- No file yet : the whole area opens the file picker -->
        <div
          v-if="!modelValue"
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
                {{ modelValue.name }}
              </div>
              <div class="text-sm text-gray-500">
                {{ formatFileSize(modelValue.size) }} · Ready to upload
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
      <span v-if="error" class="absolute -bottom-6 left-0 text-[11px] text-red-500 leading-tight">{{
        error
      }}</span>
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
          • Temperature (°C), Humidity (%), Wind speed (m/s), Pressure (kPa), Solar Radiation
          (MJ/m2), Sunlight Fraction (%), Sunshine Hours: fill min and max, or avg. Needed when ET
          Source is Penman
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
          <span class="font-semibold capitalize">{{ resolution }}</span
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
</template>
