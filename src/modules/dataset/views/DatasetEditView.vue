<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useToast } from '@/core/composables/useToast'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import type { DatasetForm } from '@/modules/dataset/types/dataset'
import {
  fetchDataset,
  fetchEditDataset,
  getDatasetApiErrorMessage,
} from '@/modules/dataset/types/api'
import DatasetNavigation from '@/modules/dataset/components/organisms/DatasetNavigation.vue'
import DatasetFormGeneral from '@/modules/dataset/components/organisms/DatasetFormGeneral.vue'
import DatasetFormConfiguration from '@/modules/dataset/components/organisms/DatasetFormConfiguration.vue'
import {
  validateDatasetGeneral,
  validateDatasetConfiguration,
  type DatasetFormErrors,
} from '@/modules/dataset/utils/datasetValidation'

const route = useRoute()
const router = useRouter()
const { addToast } = useToast()

const datasetId = String(route.params.id || '')
const isFetching = ref(true)
/** If loading fails, hide the form so an empty form can't overwrite the dataset on save */
const loadError = ref(false)
const isSubmitting = ref(false)

const formData = ref<DatasetForm>({
  name: '',
  basin: null,
  startYear: '',
  endYear: '',
  resolution: 'daily',
  normalizationMode: 'manual',
  etSource: 'manual',
})
const errors = ref<DatasetFormErrors>({})

const loadDataset = async () => {
  try {
    isFetching.value = true
    loadError.value = false
    const data = await fetchDataset(datasetId)

    formData.value = {
      name: data.name || '',
      basin: data.basin?.uid || null,
      /** The dates are YYYY-MM-DD; the form only works with whole years */
      startYear: (data.dateRange?.start || '').slice(0, 4),
      endYear: (data.dateRange?.end || '').slice(0, 4),
      resolution: data.resolution,
      /** Left empty when the backend doesn't return it, so the user has to pick it again */
      normalizationMode: data.normalizationMode as DatasetForm['normalizationMode'],
      etSource: data.etSource,
    }
  } catch (error) {
    console.error('Failed to load dataset:', error)
    loadError.value = true
    addToast('Failed to load dataset details. Please try again.', 'danger', 5000)
  } finally {
    isFetching.value = false
  }
}

onMounted(() => {
  loadDataset()
})

const validate = (): boolean => {
  errors.value = {
    ...validateDatasetGeneral(formData.value),
    ...validateDatasetConfiguration(formData.value),
  }
  return Object.keys(errors.value).length === 0
}

const submitForm = async () => {
  if (!validate()) {
    const firstError = Object.values(errors.value)[0]
    addToast(firstError || 'Please fill in all required fields correctly', 'danger')
    return
  }

  try {
    isSubmitting.value = true
    const updatedDataset = await fetchEditDataset(datasetId, {
      name: formData.value.name,
      basinId: String(formData.value.basin),
      /** The form only asks for years; the dataset covers those whole years */
      startDate: `${formData.value.startYear}-01-01`,
      endDate: `${formData.value.endYear}-12-31`,
      resolution: formData.value.resolution,
      normalizationMode: formData.value.normalizationMode,
      etSource: formData.value.etSource,
    })
    addToast(
      `Dataset "${updatedDataset?.name || formData.value.name}" updated successfully.`,
      'success',
    )
    router.push(`/datasets/${datasetId}`)
  } catch (error) {
    console.error('Failed to update dataset:', error)
    addToast(
      getDatasetApiErrorMessage(error, 'Failed to update dataset. Please try again.'),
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
      title="Edit Dataset"
      description="Update the dataset information and configuration"
      page-title-class="gap-1"
    />

    <div v-if="isFetching" class="p-8 text-center text-gray-500">Loading dataset details...</div>

    <div v-else-if="loadError" class="flex flex-col items-center gap-3 p-8 text-center">
      <p class="text-destructive">Could not load this dataset, so it can't be edited right now.</p>
      <div class="flex gap-2">
        <BaseButton label="Back to Datasets" color="muted" :as-link="true" :to="'/datasets'" />
        <BaseButton label="Try Again" color="primary" @click="loadDataset" />
      </div>
    </div>

    <form v-else class="flex flex-col gap-4" @submit.prevent="submitForm">
      <Card class-name="p-2 rounded">
        <template #header>
          <h3 class="text-lg font-semibold text-gray-900">General Information</h3>
          <p class="text-sm text-gray-500">Basic details of the dataset.</p>
        </template>
        <template #body>
          <DatasetFormGeneral v-model="formData" v-model:errors="errors" />
        </template>
      </Card>

      <Card class-name="p-2 rounded">
        <template #header>
          <h3 class="text-lg font-semibold text-gray-900">Configuration</h3>
          <p class="text-sm text-gray-500">ET source and normalization mode.</p>
        </template>
        <template #body>
          <DatasetFormConfiguration v-model="formData" :errors="errors" />
        </template>
      </Card>

      <div class="flex justify-end gap-2">
        <BaseButton
          label="Cancel"
          color="muted"
          :as-link="true"
          :to="`/datasets/${datasetId}`"
          :attributes="{ id: 'btn-cancel-dataset' }"
        />
        <BaseButton
          type="submit"
          color="primary"
          icon="edit"
          icon-position="start"
          :label="isSubmitting ? 'Saving...' : 'Save Changes'"
          :disabled="isSubmitting"
          :attributes="{ id: 'btn-submit-dataset' }"
        />
      </div>
    </form>
  </div>
</template>
