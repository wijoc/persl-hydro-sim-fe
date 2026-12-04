<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useToast } from '@/core/composables/useToast'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import type { DatasetForm, DatasetStatus } from '@/modules/dataset/types/dataset'
import {
  fetchDataset,
  fetchEditDataset,
  getDatasetApiErrorMessage,
  isDatasetLockedError,
  type DatasetEditRequest,
} from '@/modules/dataset/types/api'
import {
  getDatasetEditableFields,
  DATASET_EDIT_BLOCKED_MESSAGE,
} from '@/modules/dataset/types/constants'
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

/** The status decides which fields can be edited, see getDatasetEditableFields */
const status = ref<DatasetStatus | undefined>(undefined)
const editableFields = computed(() => getDatasetEditableFields(status.value))
const canEdit = computed(() => editableFields.value.length > 0)

/** Tells the user why some fields are locked and what saving will do */
const editNotice = computed(() => {
  if (status.value === 'invalid' || status.value === 'normalization-error') {
    return 'Only the name, basin and normalization mode can be changed now. Changing the basin or the normalization mode moves the dataset back to Draft, so it has to be validated again.'
  }
  if (status.value === 'valid') {
    return 'This dataset is valid, so only its name can be changed.'
  }
  return ''
})

const loadDataset = async () => {
  try {
    isFetching.value = true
    loadError.value = false
    const data = await fetchDataset(datasetId)
    status.value = data.status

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
  const allErrors: DatasetFormErrors = {
    ...validateDatasetGeneral(formData.value),
    ...validateDatasetConfiguration(formData.value),
  }

  /** Only check the fields that can be edited : a locked field can't be fixed by the user */
  const editableErrors: DatasetFormErrors = {}
  for (const field of editableFields.value) {
    if (allErrors[field]) {
      editableErrors[field] = allErrors[field]
    }
  }

  errors.value = editableErrors
  return Object.keys(errors.value).length === 0
}

/** PATCH : send only the fields the status allows, the API rejects the others */
const buildEditRequest = (): DatasetEditRequest => {
  const fields = editableFields.value
  const request: DatasetEditRequest = {}

  if (fields.includes('name')) {
    request.name = formData.value.name
  }
  if (fields.includes('basin')) {
    request.basinId = String(formData.value.basin)
  }
  /** The form only asks for years; the dataset covers those whole years */
  if (fields.includes('startYear')) {
    request.startDate = `${formData.value.startYear}-01-01`
  }
  if (fields.includes('endYear')) {
    request.endDate = `${formData.value.endYear}-12-31`
  }
  if (fields.includes('resolution')) {
    request.resolution = formData.value.resolution
  }
  if (fields.includes('normalizationMode')) {
    request.normalizationMode = formData.value.normalizationMode
  }
  if (fields.includes('etSource')) {
    request.etSource = formData.value.etSource
  }

  return request
}

const submitForm = async () => {
  if (!canEdit.value) {
    return
  }

  if (!validate()) {
    const firstError = Object.values(errors.value)[0]
    addToast(firstError || 'Please fill in all required fields correctly', 'danger')
    return
  }

  try {
    isSubmitting.value = true
    const updatedDataset = await fetchEditDataset(datasetId, buildEditRequest())
    const name = updatedDataset?.name || formData.value.name

    /** Changing the basin or the mode of an invalid dataset moves it back to draft */
    if (updatedDataset?.status === 'draft' && status.value !== 'draft') {
      addToast(
        `Dataset "${name}" updated and moved back to Draft. Validate it again before normalizing.`,
        'success',
        6000,
      )
    } else {
      addToast(`Dataset "${name}" updated successfully.`, 'success')
    }
    router.push(`/datasets/${datasetId}`)
  } catch (error) {
    console.error('Failed to update dataset:', error)
    addToast(
      getDatasetApiErrorMessage(error, 'Failed to update dataset. Please try again.'),
      'danger',
      5000,
    )
    /** 409 : the status changed since the page loaded (e.g. normalization started), show the current one */
    if (isDatasetLockedError(error)) {
      await loadDataset()
    }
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

    <!-- Locked : nothing can be edited in this status -->
    <div v-else-if="!canEdit" class="flex flex-col items-center gap-3 p-8 text-center">
      <p class="text-gray-700">{{ DATASET_EDIT_BLOCKED_MESSAGE }}</p>
      <BaseButton
        label="Back to Dataset"
        color="muted"
        :as-link="true"
        :to="`/datasets/${datasetId}`"
      />
    </div>

    <form v-else class="flex flex-col gap-4" @submit.prevent="submitForm">
      <div
        v-if="editNotice"
        class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700"
      >
        {{ editNotice }}
      </div>

      <Card class-name="p-2 rounded">
        <template #header>
          <h3 class="text-lg font-semibold text-gray-900">General Information</h3>
          <p class="text-sm text-gray-500">Basic details of the dataset.</p>
        </template>
        <template #body>
          <DatasetFormGeneral
            v-model="formData"
            v-model:errors="errors"
            :editable-fields="editableFields"
          />
        </template>
      </Card>

      <Card class-name="p-2 rounded">
        <template #header>
          <h3 class="text-lg font-semibold text-gray-900">Configuration</h3>
          <p class="text-sm text-gray-500">ET source and normalization mode.</p>
        </template>
        <template #body>
          <DatasetFormConfiguration
            v-model="formData"
            :errors="errors"
            :editable-fields="editableFields"
          />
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
