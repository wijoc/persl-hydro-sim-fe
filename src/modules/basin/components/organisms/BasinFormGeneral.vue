<script setup lang="ts">
import { computed } from 'vue'

import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledTextarea from '@/core/components/molecules/form/LabeledTextarea.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'

import { formatLocaleNumber, toNumber } from '@/core/utils/number'

import type { BasinStatus } from '@/modules/basin/types/basin'
import type { BasinCreateRequest, BasinRequest } from '@/modules/basin/types/api'

import { km2ToM2, m2ToKm2 } from '@/modules/basin/utils/basinArea'

type GeneralFormState = BasinCreateRequest | BasinRequest | Record<string, any>

const props = defineProps<{
  form: GeneralFormState
  /** Key by field name, from validateBasinForm */
  errors: Record<string, string>
}>()

const emit = defineEmits(['update:form'])

const statusOptions: Array<{ value: BasinStatus; label: string }> = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'draft', label: 'Draft' },
]

const updateField = (key: string, value: any) => {
  const updated: Record<string, any> = { ...props.form, [key]: value }

  // Sync field aliases between create and edit request objects
  if (key === 'riverName' || key === 'river') {
    updated.riverName = value
    updated.river = value
  } else if (key === 'area' || key === 'areaM2') {
    updated.area = value
    updated.areaM2 = value
  } else if (key === 'slopePercentage' || key === 'slopePercent') {
    updated.slopePercentage = value
    updated.slopePercent = value
  }

  emit('update:form', updated)
}

/**
 * The form keeps the area in m² (follow the API reuestBody),
 * the input shows and accepts km²
 */
const areaKm2Value = computed(() => {
  const formFields = props.form as Record<string, number | string | null | undefined>
  const areaM2 = toNumber(formFields.area ?? formFields.areaM2)
  if (areaM2 === null) return ''
  return String(m2ToKm2(areaM2))
})

/** What will be saved, e.g. "= 27,516,000 m²" */
const areaM2Hint = computed(() => {
  const formFields = props.form as Record<string, number | string | null | undefined>
  const areaM2 = toNumber(formFields.area ?? formFields.areaM2)
  if (areaM2 === null || areaM2 <= 0) return ''
  return `= ${formatLocaleNumber(areaM2)} m²`
})

const updateAreaKm2 = (value: string) => {
  if (value === '') {
    updateField('area', '')
    return
  }
  updateField('area', km2ToM2(Number(value)))
}
</script>

<template>
  <div class="basin-form-general">
    <!-- Row 1: Name & Status -->
    <div class="form-row">
      <LabeledInput
        :model-value="String(form.name ?? '')"
        label="Name"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.name"
        :input-attributes="{ id: 'basin-name', placeholder: 'Enter basin name' }"
        @update:model-value="updateField('name', $event)"
      />
      <LabeledSelect
        :model-value="form.status || 'active'"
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
        :model-value="String(form.country ?? '')"
        label="Country"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.country"
        :input-attributes="{ id: 'basin-country', placeholder: 'Enter country' }"
        @update:model-value="updateField('country', $event)"
      />
      <LabeledInput
        :model-value="String(form.region ?? '')"
        label="Region"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.region"
        :input-attributes="{ id: 'basin-region', placeholder: 'Enter region' }"
        @update:model-value="updateField('region', $event)"
      />
    </div>

    <!-- Row 3: River Name -->
    <div class="form-row-justify-left">
      <LabeledInput
        :model-value="String((form as any).riverName ?? (form as any).river ?? '')"
        label="River Name"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: 'basin-river', placeholder: 'Enter river name' }"
        @update:model-value="updateField('riverName', $event)"
      />
    </div>

    <!-- Row 4: Center Latitude & Longitude -->
    <div class="form-row">
      <LabeledInput
        :model-value="String((form as any).centerLatitude ?? '')"
        label="Center Latitude"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.centerLatitude"
        :input-attributes="{ id: 'basin-latitude', placeholder: 'e.g. -6.2088', step: 'any' }"
        @update:model-value="updateField('centerLatitude', $event === '' ? '' : Number($event))"
      />
      <LabeledInput
        :model-value="String((form as any).centerLongitude ?? '')"
        label="Center Longitude"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.centerLongitude"
        :input-attributes="{ id: 'basin-longitude', placeholder: 'e.g. 106.8456', step: 'any' }"
        @update:model-value="updateField('centerLongitude', $event === '' ? '' : Number($event))"
      />
    </div>

    <!-- Row 5: Area & Avg Elevation -->
    <div class="form-row">
      <LabeledInput
        :model-value="areaKm2Value"
        label="Area (km²)"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.area"
        :hint="areaM2Hint"
        :input-attributes="{
          id: 'basin-area',
          placeholder: 'Enter area in km²',
          min: '0',
          step: 'any',
        }"
        @update:model-value="updateAreaKm2"
      />
      <LabeledInput
        :model-value="String((form as any).avgElevation ?? '')"
        label="Avg Elevation (m)"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.avgElevation"
        :input-attributes="{ id: 'basin-elevation', placeholder: 'Enter avg elevation in m' }"
        @update:model-value="updateField('avgElevation', $event === '' ? '' : Number($event))"
      />
    </div>

    <!-- Row 6: Slope & Soil Type -->
    <div class="form-row-justify-left">
      <LabeledInput
        :model-value="String((form as any).slopePercentage ?? (form as any).slopePercent ?? '')"
        label="Slope (%)"
        type="number"
        :required="true"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors.slopePercentage"
        :input-attributes="{
          id: 'basin-slope',
          placeholder: 'Enter slope percentage',
          min: '0',
          max: '100',
          step: 'any',
        }"
        @update:model-value="updateField('slopePercentage', $event === '' ? '' : Number($event))"
      />
    </div>

    <!-- Row 7: Description -->
    <div class="form-row">
      <LabeledTextarea
        :model-value="form.description ?? ''"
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
