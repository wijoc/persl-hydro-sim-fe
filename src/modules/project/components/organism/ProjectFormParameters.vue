<script setup lang="ts">
import { computed } from 'vue'
import type { Methods } from '@/core/types/constant'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import type { ProjectParameters } from '@/modules/project/types/project'
import {
  PROJECT_PARAMETER_FIELDS,
  PROJECT_PARAMETER_GROUPS,
} from '@/modules/project/types/constants'
import {
  getFieldElementId,
  type ProjectFormErrors,
} from '@/modules/project/utils/projectValidation'

/** Parameter inputs of a project, grouped like the API expects.
 * Shared by the create and edit pages */
const parameters = defineModel<ProjectParameters>({ required: true })

const props = defineProps<{
  /** Method sections are only shown when the project uses that method */
  methods: Methods[]
  errors: ProjectFormErrors
}>()

const emit = defineEmits<{
  /** A parameter was edited, e.g. to clear its API error */
  (e: 'field-input', key: keyof ProjectParameters): void
}>()

/** Input step matching the decimals the field allows, e.g. 4 decimals -> "0.0001".
 * Without it the browser blocks submitting a value with more decimals than the step */
const getStep = (decimals = 4): string => (1 / 10 ** decimals).toFixed(decimals)

const parameterGroups = computed(() => {
  return PROJECT_PARAMETER_GROUPS.filter(
    (group) => group.method === null || props.methods.includes(group.method),
  ).map((group) => ({
    ...group,
    fields: PROJECT_PARAMETER_FIELDS.filter((field) => field.group === group.key),
  }))
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div v-for="group in parameterGroups" :key="group.key">
      <h4 class="font-semibold mb-3">{{ group.title }} :</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-7">
        <LabeledInput
          v-for="field in group.fields"
          :key="field.key"
          type="number"
          :label="field.unit ? `${field.label} (${field.unit})` : field.label"
          v-model.number="parameters[field.key]"
          input-class="w-full"
          :error="errors[field.key]"
          :input-attributes="{
            id: getFieldElementId(field.key),
            placeholder: field.placeholder,
            step: getStep(field.decimals),
            min: field.min,
            max: field.max,
          }"
          @update:model-value="emit('field-input', field.key)"
        />
      </div>
    </div>
  </div>
</template>
