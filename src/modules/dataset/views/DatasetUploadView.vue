<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isAxiosError } from 'axios'

import { ET_SOURCE } from '@/core/types/constant'
import { useToast } from '@/core/composables/useToast'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import type { DatasetDetail } from '@/modules/dataset/types/dataset'
import { fetchDataset, fetchUploadDatasetTimeseries } from '@/modules/dataset/types/api'
import { mapToDatasetDetail } from '@/modules/dataset/types/mapper'
import DatasetNavigation from '@/modules/dataset/components/organisms/DatasetNavigation.vue'
import DatasetCsvUpload from '@/modules/dataset/components/organisms/DatasetCsvUpload.vue'

const route = useRoute()
const router = useRouter()
const { addToast } = useToast()

const datasetId = route.params.id as string
const datasetDetailUrl = `/datasets/${datasetId}`

/** The dataset decides which sample file and requirements are shown */
const dataset = ref<DatasetDetail | null>(null)
const isLoadingDataset = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    const data = await fetchDataset(datasetId)
    dataset.value = mapToDatasetDetail(data)
  } catch (error) {
    console.error('Failed to load dataset:', error)
    loadError.value = 'Failed to load the dataset. Please go back and try again.'
  } finally {
    isLoadingDataset.value = false
  }
})

const pageDescription = computed(() => {
  if (!dataset.value) {
    return 'Upload time-series data for this dataset'
  }
  return `Upload time-series data for: ${dataset.value.name}`
})

/** Unlike create, the file is required here : uploading is the whole point of this page */
const file = ref<File | undefined>(undefined)
const fileError = ref<string | undefined>(undefined)
const isSubmitting = ref(false)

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
  return 'Failed to upload the file. Please try again.'
}

const submitForm = async () => {
  if (!file.value) {
    fileError.value = 'Please select a CSV file to upload'
    addToast('Please select a CSV file to upload', 'danger')
    return
  }

  try {
    isSubmitting.value = true
    await fetchUploadDatasetTimeseries(datasetId, file.value)
    /** The toast container lives in App.vue, so the toast stays visible after navigating */
    addToast('File uploaded successfully.', 'success')
    router.push(datasetDetailUrl)
  } catch (error) {
    console.error('Failed to upload file:', error)
    addToast(getApiErrorMessage(error), 'danger', 5000)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <DatasetNavigation />
    <PageHeader title="Upload CSV Data" :description="pageDescription" page-title-class="gap-1" />

    <Card v-if="isLoadingDataset || loadError" class-name="p-4">
      <template #body>
        <p class="p-2 text-sm" :class="loadError ? 'text-red-600' : 'text-gray-500'">
          {{ loadError || 'Loading dataset...' }}
        </p>
      </template>
    </Card>

    <section v-else-if="dataset">
      <form @submit.prevent="submitForm">
        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">Upload Time-Series Data</h3>
            <p class="text-sm text-gray-500">Upload rainfall and climate data for simulation</p>
          </template>

          <template #body>
            <DatasetCsvUpload
              v-model="file"
              :resolution="dataset.resolution"
              :et-source="dataset.etSource ?? ET_SOURCE.MANUAL"
              :error="fileError"
              @update:model-value="fileError = undefined"
            />

            <!-- Form Actions -->
            <div class="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
              <BaseButton
                type="button"
                color="secondary"
                label="Cancel"
                class-name="w-28 bg-white"
                :as-link="true"
                :to="datasetDetailUrl"
              />
              <BaseButton
                type="submit"
                color="primary"
                :label="isSubmitting ? 'Uploading...' : 'Upload File'"
                icon="upload"
                icon-position="start"
                class-name="w-36"
                :disabled="isSubmitting"
              />
            </div>
          </template>
        </Card>
      </form>
    </section>
  </div>
</template>
