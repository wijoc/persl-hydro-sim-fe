<script setup lang="ts">
import { computed, onMounted } from 'vue'

import type { SelectOption } from '@/core/types/api_common'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseYearPicker from '@/core/components/atoms/BaseYearPicker.vue'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import type { DatasetForm } from '@/modules/dataset/types/dataset'
import {
  DATASET_RESOLUTION_OPTIONS,
  type DatasetEditableField,
} from '@/modules/dataset/types/constants'
import {
  DATASET_MIN_YEAR,
  DATASET_MAX_YEAR,
  DATASET_MAX_YEAR_SPAN,
  type DatasetFormErrors,
} from '@/modules/dataset/utils/datasetValidation'

/** Name, basin, resolution and year range of a dataset. Shared by the create and edit pages */
const form = defineModel<DatasetForm>({ required: true })
const errors = defineModel<DatasetFormErrors>('errors', { required: true })

/** Edit page only : the fields the dataset's status allows. Not set means every field is editable */
const props = defineProps<{
  editableFields?: DatasetEditableField[]
}>()

const isDisabled = (field: DatasetEditableField): boolean => {
  if (!props.editableFields) {
    return false
  }
  return !props.editableFields.includes(field)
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

/** The end year must be between the start year and DATASET_MAX_YEAR_SPAN years after it */
const endYearMin = computed(() => {
  return form.value.startYear ? Number(form.value.startYear) : DATASET_MIN_YEAR
})
const endYearMax = computed(() => {
  if (!form.value.startYear) {
    return DATASET_MAX_YEAR
  }
  return Math.min(Number(form.value.startYear) + DATASET_MAX_YEAR_SPAN - 1, DATASET_MAX_YEAR)
})

/** Picking a start year that makes the current end year invalid clears the end year */
const handleStartYearChange = () => {
  errors.value.startYear = undefined
  const endYear = Number(form.value.endYear)
  if (form.value.endYear && (endYear < endYearMin.value || endYear > endYearMax.value)) {
    form.value.endYear = ''
  }
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <LabeledInput
      label="Name"
      wrapper-class="w-full"
      input-class="w-full"
      v-model="form.name"
      :error="errors.name"
      :input-attributes="{ disabled: isDisabled('name') }"
      required
    />

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <LabeledSelect
        label="Select Basin"
        v-model="form.basin"
        :options="basinOptions"
        option-default="Select Basin"
        labelLayout="stacked"
        wrapper-class="w-full"
        input-class="w-full"
        :error="errors.basin"
        :disabled="isDisabled('basin')"
      />

      <LabeledSelect
        label="Select Resolution"
        v-model="form.resolution"
        :options="DATASET_RESOLUTION_OPTIONS"
        option-default="Select Resolution"
        labelLayout="stacked"
        wrapper-class="w-full"
        input-class="w-full"
        :error="errors.resolution"
        :disabled="isDisabled('resolution')"
      />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Year pickers, laid out like the other labeled fields -->
      <div class="relative flex w-full flex-col gap-2">
        <label class="text-sm font-medium text-gray-700">Start Year</label>
        <BaseYearPicker
          v-model="form.startYear"
          :min="DATASET_MIN_YEAR"
          :max="DATASET_MAX_YEAR"
          :invalid="Boolean(errors.startYear)"
          :disabled="isDisabled('startYear')"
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
          v-model="form.endYear"
          :min="endYearMin"
          :max="endYearMax"
          :invalid="Boolean(errors.endYear)"
          :disabled="isDisabled('endYear')"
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
        A dataset covers whole years, from 1 January of the start year to 31 December of the end
        year, up to {{ DATASET_MAX_YEAR_SPAN }} years.
        <template v-if="form.startYear && form.endYear">
          This dataset will run from
          <span class="font-semibold">01-01-{{ form.startYear }}</span> to
          <span class="font-semibold">31-12-{{ form.endYear }}</span
          >.
        </template>
      </p>
    </div>
  </div>
</template>
