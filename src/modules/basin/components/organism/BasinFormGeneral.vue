<script setup lang="ts">
import type { BasinForm, SoilType, BasinStatus } from '@/modules/basin/types/basin'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledTextarea from '@/core/components/molecules/form/LabeledTextarea.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'

const props = defineProps<{
  form: BasinForm
}>()

const emit = defineEmits(['update:form'])

const soilTypeOptions: Array<{ value: SoilType; label: string }> = [
  { value: 'clay', label: 'Clay' },
  { value: 'sandy', label: 'Sandy' },
  { value: 'loam', label: 'Loam' },
  { value: 'silt', label: 'Silt' },
  { value: 'peat', label: 'Peat' },
  { value: 'chalk', label: 'Chalk' },
  { value: 'laterite', label: 'Laterite' },
  { value: 'alluvial', label: 'Alluvial' },
]

const statusOptions: Array<{ value: BasinStatus; label: string }> = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'draft', label: 'Draft' },
]

const updateField = <K extends keyof BasinForm>(key: K, value: BasinForm[K]) => {
  emit('update:form', { ...props.form, [key]: value })
}
</script>

<template>
  <div class="basin-form-general">
    <!-- Row 1: Name & Status -->
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.name)"
        label="Name"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-name', placeholder: 'Enter basin name' }"
        @update:model-value="updateField('name', $event)"
      />
      <LabeledSelect
        :model-value="form.status"
        label="Status"
        :required="true"
        :options="statusOptions"
        option-default="Select Status"
        label-layout="stacked"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-status' }"
        @update:model-value="updateField('status', $event as BasinStatus)"
      />
    </div>

    <!-- Row 2: Country & Region -->
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.country)"
        label="Country"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-country', placeholder: 'Enter country' }"
        @update:model-value="updateField('country', $event)"
      />
      <LabeledInput
        :model-value="String(form.region)"
        label="Region"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-region', placeholder: 'Enter region' }"
        @update:model-value="updateField('region', $event)"
      />
    </div>

    <!-- Row 3: River Name -->
    <div class="form-row-justify-left">
      <LabeledInput
        :model-value="String(form.river)"
        label="River Name"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-river', placeholder: 'Enter river name' }"
        @update:model-value="updateField('river', $event)"
      />
    </div>

    <!-- Row 4: Center Latitude & Longitude -->
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.centerLatitude)"
        label="Center Latitude"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-latitude', placeholder: 'e.g. -6.2088', step: 'any' }"
        @update:model-value="updateField('centerLatitude', $event === '' ? '' : Number($event))"
      />
      <LabeledInput
        :model-value="String(form.centerLongitude)"
        label="Center Longitude"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-longitude', placeholder: 'e.g. 106.8456', step: 'any' }"
        @update:model-value="updateField('centerLongitude', $event === '' ? '' : Number($event))"
      />
    </div>

    <!-- Row 5: Area & Avg Elevation -->
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.areaM2)"
        label="Area (m²)"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-area', placeholder: 'Enter area in m²', min: '0' }"
        @update:model-value="updateField('areaM2', $event === '' ? '' : Number($event))"
      />
      <LabeledInput
        :model-value="String(form.avgElevation)"
        label="Avg Elevation (m)"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-elevation', placeholder: 'Enter avg elevation in m' }"
        @update:model-value="updateField('avgElevation', $event === '' ? '' : Number($event))"
      />
    </div>

    <!-- Row 6: Slope & Soil Type -->
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.slopePercent)"
        label="Slope (%)"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: 'basin-slope',
          placeholder: 'Enter slope percentage',
          min: '0',
          max: '100',
          step: 'any',
        }"
        @update:model-value="updateField('slopePercent', $event === '' ? '' : Number($event))"
      />
      <LabeledSelect
        :model-value="form.soilType"
        label="Soil Type"
        :required="true"
        :options="soilTypeOptions"
        option-default="Select Soil Type"
        label-layout="stacked"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-soil-type' }"
        @update:model-value="updateField('soilType', $event as SoilType)"
      />
    </div>

    <!-- Row 7: Description -->
    <div class="form-row">
      <LabeledTextarea
        :model-value="form.description"
        label="Description"
        wrapper-class="form-field-full"
        input-class="w-full"
        :rows="3"
        :input-attributes="{ id: 'basin-description', placeholder: 'Enter basin description' }"
        @update:model-value="updateField('description', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
</style>
