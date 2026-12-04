<script setup lang="ts">
import {
  ET_SOURCE,
  NORMALIZATION_MODE,
  type EtSource,
  type NormalizationMode,
} from '@/core/types/constant'

import type { DatasetForm } from '@/modules/dataset/types/dataset'
import type { DatasetFormErrors } from '@/modules/dataset/utils/datasetValidation'
import type { DatasetEditableField } from '@/modules/dataset/types/constants'

/** ET source and normalization mode of a dataset. Shared by the create and edit pages */
const formData = defineModel<DatasetForm>({ required: true })

const props = defineProps<{
  errors: DatasetFormErrors
  /** Edit page only : the fields the dataset's status allows. Not set means every field is editable */
  editableFields?: DatasetEditableField[]
}>()

const isDisabled = (field: DatasetEditableField): boolean => {
  if (!props.editableFields) {
    return false
  }
  return !props.editableFields.includes(field)
}

const selectEtSource = (value: EtSource) => {
  if (!isDisabled('etSource')) {
    formData.value.etSource = value
  }
}

const selectNormalizationMode = (value: NormalizationMode) => {
  if (!isDisabled('normalizationMode')) {
    formData.value.normalizationMode = value
  }
}

/** A locked option looks faded and can't be clicked */
const optionClass = (field: DatasetEditableField, isSelected: boolean): string => {
  const selectedClass = isSelected ? 'border-primary bg-primary/5' : 'border-gray-200'
  if (isDisabled(field)) {
    return `${selectedClass} cursor-not-allowed opacity-60`
  }
  return isSelected ? selectedClass : `${selectedClass} cursor-pointer hover:border-primary/50`
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="relative">
      <label class="text-sm font-medium text-gray-700 block mb-3">Select ET Source</label>
      <div class="flex flex-col gap-3">
        <div
          class="border rounded-md p-4 transition-colors"
          :class="optionClass('etSource', formData.etSource === ET_SOURCE.MANUAL)"
          @click="selectEtSource(ET_SOURCE.MANUAL)"
        >
          <div class="font-semibold text-base mb-1">Manual</div>
          <div class="text-sm text-gray-600">
            Use manually provided Evapotranspiration (ET) data from the dataset.
          </div>
        </div>

        <div
          class="border rounded-md p-4 transition-colors"
          :class="optionClass('etSource', formData.etSource === ET_SOURCE.PENMAN_MOD)"
          @click="selectEtSource(ET_SOURCE.PENMAN_MOD)"
        >
          <div class="font-semibold text-base mb-1">Penman Mod</div>
          <div class="text-sm text-gray-600">
            Calculate Evapotranspiration automatically using the Penman Mod method.
          </div>
        </div>
        <div
          class="border rounded-md p-4 transition-colors"
          :class="optionClass('etSource', formData.etSource === ET_SOURCE.PENMAN_MONTITH)"
          @click="selectEtSource(ET_SOURCE.PENMAN_MONTITH)"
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
          class="border rounded-md p-4 transition-colors"
          :class="
            optionClass(
              'normalizationMode',
              formData.normalizationMode === NORMALIZATION_MODE.MANUAL,
            )
          "
          @click="selectNormalizationMode(NORMALIZATION_MODE.MANUAL)"
        >
          <div class="font-semibold text-base mb-1">Manual</div>
          <div class="text-sm text-gray-600">Manually define normalizations for your dataset.</div>
        </div>

        <div
          class="border rounded-md p-4 transition-colors"
          :class="
            optionClass(
              'normalizationMode',
              formData.normalizationMode === NORMALIZATION_MODE.AUTOMATIC,
            )
          "
          @click="selectNormalizationMode(NORMALIZATION_MODE.AUTOMATIC)"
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
</template>
