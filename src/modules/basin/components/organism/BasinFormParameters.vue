<script setup lang="ts">
import type { BasinForm, BasinBaseParameters } from '@/modules/basin/types/basin'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'

const props = defineProps<{
  form: BasinForm
}>()

const emit = defineEmits(['update:form'])

const updateParam = <K extends keyof BasinBaseParameters>(key: K, value: string) => {
  const numValue = value === '' ? 0 : Number(value)
  emit('update:form', {
    ...props.form,
    baseParameters: {
      ...props.form.baseParameters,
      [key]: numValue,
    },
  })
}
</script>

<template>
  <div class="basin-form-parameters">
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.baseParameters.infiltrationCoefficient)"
        label="Infiltration Coefficient"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-infiltration',
          placeholder: 'e.g. 0.35',
          step: '0.01',
          min: '0',
        }"
        @update:model-value="updateParam('infiltrationCoefficient', $event)"
      />
      <LabeledInput
        :model-value="String(form.baseParameters.runoffCoefficient)"
        label="Runoff Coefficient"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-runoff', placeholder: 'e.g. 0.45', step: '0.01', min: '0' }"
        @update:model-value="updateParam('runoffCoefficient', $event)"
      />
    </div>

    <div class="form-row">
      <LabeledInput
        :model-value="String(form.baseParameters.soilMoistureCapacity)"
        label="Soil Moisture Capacity (mm)"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-soil-moisture',
          placeholder: 'e.g. 200',
          step: '0.01',
          min: '0',
        }"
        @update:model-value="updateParam('soilMoistureCapacity', $event)"
      />
      <LabeledInput
        :model-value="String(form.baseParameters.baseflowFactor)"
        label="Baseflow Factor"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-baseflow',
          placeholder: 'e.g. 0.15',
          step: '0.01',
          min: '0',
        }"
        @update:model-value="updateParam('baseflowFactor', $event)"
      />
    </div>

    <div class="form-row-justify-left">
      <LabeledInput
        :model-value="String(form.baseParameters.exposedSurfaceFactor)"
        label="Exposed Surface Factor"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-exposed-surface',
          placeholder: 'e.g. 0.60',
          step: '0.01',
          min: '0',
        }"
        @update:model-value="updateParam('exposedSurfaceFactor', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
</style>
