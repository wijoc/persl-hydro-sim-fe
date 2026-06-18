<script setup lang="ts">
import type { BasinForm, BasinSoilType } from '@/modules/basin/types/basin'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

const props = defineProps<{
  form: BasinForm
}>()

// MOCK : Will get data from API
const soilTypeOptions: Array<{ value: string; label: string }> = [
  { value: 'clay', label: 'Clay' },
  { value: 'sandy', label: 'Sandy' },
  { value: 'loam', label: 'Loam' },
  { value: 'silt', label: 'Silt' },
  { value: 'peat', label: 'Peat' },
  { value: 'chalk', label: 'Chalk' },
  { value: 'laterite', label: 'Laterite' },
  { value: 'alluvial', label: 'Alluvial' },
]

const emit = defineEmits(['update:form'])

const addSoilType = () => {
  emit('update:form', {
    ...props.form,
    soilTypes: [
      ...props.form.soilTypes,
      { soilType: '', percentage: '' } as unknown as BasinSoilType,
    ],
  })
}

const updateSoilType = (index: number, field: 'soilType' | 'percentage', value: string) => {
  const newSoilTypes = [...props.form.soilTypes]
  newSoilTypes[index] = {
    ...newSoilTypes[index],
    [field]: field === 'percentage' ? (value === '' ? '' : Number(value)) : value,
  }
  emit('update:form', {
    ...props.form,
    soilTypes: newSoilTypes,
  })
}

const removeSoilType = (index: number) => {
  const updated = props.form.soilTypes.filter((_, i) => i !== index)
  emit('update:form', {
    ...props.form,
    soilTypes: updated,
  })
}
</script>

<template>
  <div class="basin-form-dynamic">
    <div v-for="(st, index) in form.soilTypes" :key="index" class="basin-form-dynamic-row">
      <LabeledSelect
        :model-value="String(st.soilType)"
        label="Soil Type"
        :required="true"
        :options="soilTypeOptions"
        option-default="Select Soil Type"
        label-layout="stacked"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: `soil-type-${index}` }"
        @update:model-value="updateSoilType(index, 'soilType', $event)"
      />
      <LabeledInput
        :model-value="String(st.percentage)"
        label="Percentage"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: `soil-type-percentage-${index}`,
          placeholder: 'e.g. 10',
          step: '0.1',
          min: '0',
          max: '100',
        }"
        @update:model-value="updateSoilType(index, 'percentage', $event)"
      />
      <div class="basin-form-dynamic-add-action">
        <BaseButton
          icon="delete"
          color="outline-danger"
          size="sm"
          :attributes="{ title: `Remove point ${index + 1}` }"
          @click.prevent="removeSoilType(index)"
        />
      </div>
    </div>

    <p v-if="form.soilTypes.length === 0" class="text-sm text-gray-400 italic">
      No soil type added yet.
    </p>

    <div>
      <BaseButton
        label="Add Soil Type"
        icon="plus"
        color="accent"
        size="sm"
        :attributes="{ id: 'btn-add-soil-type' }"
        @click.prevent="addSoilType"
      />
    </div>
  </div>
</template>

<style scoped></style>
