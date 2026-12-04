<script setup lang="ts">
import type { BasinParameters } from '@/modules/basin/types/basin'
import type { BasinCreateRequest } from '@/modules/basin/types/api'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'

const props = defineProps<{
  form: BasinCreateRequest
  /** Key by "baseParameters.<name>", from validateBasinForm */
  errors: Record<string, string>
}>()

const emit = defineEmits(['update:form'])

const updateParam = <K extends keyof BasinParameters>(key: K, value: string) => {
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
        :error="errors['baseParameters.infiltrationCoefficient']"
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
        :error="errors['baseParameters.runoffCoefficient']"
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
        :error="errors['baseParameters.soilMoistureCapacity']"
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
        :error="errors['baseParameters.baseflowFactor']"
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

    <div class="form-row">
      <LabeledInput
        :model-value="String(form.baseParameters.exposedSurfaceFactor)"
        :error="errors['baseParameters.exposedSurfaceFactor']"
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
      <LabeledInput
        :model-value="String(form.baseParameters.soilHeatFluxDensity)"
        :error="errors['baseParameters.soilHeatFluxDensity']"
        label="Soil Heat Flux Density"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-soil-heat',
          placeholder: 'e.g. 0.1',
          step: '0.01',
        }"
        @update:model-value="updateParam('soilHeatFluxDensity', $event)"
      />
    </div>

    <div class="form-row">
      <LabeledInput
        :model-value="String(form.baseParameters.shortcutConstant)"
        :error="errors['baseParameters.shortcutConstant']"
        label="Shortcut Constant"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-shortcut-const',
          placeholder: 'e.g. 1.0',
          step: '0.01',
        }"
        @update:model-value="updateParam('shortcutConstant', $event)"
      />
      <LabeledInput
        :model-value="String(form.baseParameters.correctionFactor)"
        :error="errors['baseParameters.correctionFactor']"
        label="Correction Factor"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-correction-factor',
          placeholder: 'e.g. 1.0',
          step: '0.01',
        }"
        @update:model-value="updateParam('correctionFactor', $event)"
      />
    </div>

    <div class="form-row">
      <LabeledInput
        :model-value="String(form.baseParameters.aerodynamicRoughnessMultiplier)"
        :error="errors['baseParameters.aerodynamicRoughnessMultiplier']"
        label="Aerodynamic Roughness Multiplier"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-aero-rough',
          placeholder: 'e.g. 1.0',
          step: '0.01',
        }"
        @update:model-value="updateParam('aerodynamicRoughnessMultiplier', $event)"
      />
      <LabeledInput
        :model-value="String(form.baseParameters.staticBuoyancyConstant)"
        :error="errors['baseParameters.staticBuoyancyConstant']"
        label="Static Buoyancy Constant"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-static-buoyancy',
          placeholder: 'e.g. 1.0',
          step: '0.01',
        }"
        @update:model-value="updateParam('staticBuoyancyConstant', $event)"
      />
    </div>

    <div class="form-row">
      <LabeledInput
        :model-value="String(form.baseParameters.windSensitivityScalingFactor)"
        :error="errors['baseParameters.windSensitivityScalingFactor']"
        label="Wind Sensitivity Scaling Factor"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-wind-sens',
          placeholder: 'e.g. 1.0',
          step: '0.01',
        }"
        @update:model-value="updateParam('windSensitivityScalingFactor', $event)"
      />
      <LabeledInput
        :model-value="String(form.baseParameters.angstromRegressionConstant)"
        :error="errors['baseParameters.angstromRegressionConstant']"
        label="Angstrom Regression Constant"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-angstrom',
          placeholder: 'e.g. 0.25',
          step: '0.01',
        }"
        @update:model-value="updateParam('angstromRegressionConstant', $event)"
      />
    </div>

    <div class="form-row-justify-left">
      <LabeledInput
        :model-value="String(form.baseParameters.albedo)"
        :error="errors['baseParameters.albedo']"
        label="Albedo"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-albedo',
          placeholder: 'e.g. 0.23',
          step: '0.01',
        }"
        @update:model-value="updateParam('albedo', $event)"
      />
    </div>
  </div>
</template>

<style scoped></style>
