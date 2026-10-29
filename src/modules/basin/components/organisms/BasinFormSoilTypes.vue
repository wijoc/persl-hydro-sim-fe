<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { BasinCreateRequest, BasinSoilTypeRequest } from '@/modules/basin/types/api'
import { fetchSoilTypeOptions } from '@/modules/basin/types/api'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

const props = defineProps<{
  form: BasinCreateRequest
  /** Key by "soilTypes.<index>.<field>", from validateBasinForm */
  errors: Record<string, string>
}>()

const soilTypeOptions = ref<Array<{ value: string; label: string }>>([])

onMounted(async () => {
  try {
    const data = await fetchSoilTypeOptions()
    soilTypeOptions.value = data.map((item) => ({
      value: item.uid,
      label: item.name,
    }))
  } catch (error) {
    console.error('Failed to fetch soil type options:', error)
  }
})

const emit = defineEmits(['update:form'])

const addSoilType = () => {
  emit('update:form', {
    ...props.form,
    soilTypes: [
      ...props.form.soilTypes,
      { uid: '', percentage: '' } as unknown as BasinSoilTypeRequest,
    ],
  })
}

const updateSoilType = (index: number, field: 'uid' | 'percentage', value: string) => {
  const newSoilTypes = [...props.form.soilTypes]
  newSoilTypes[index] = {
    ...newSoilTypes[index],
    [field]: field === 'percentage' ? (value === '' ? '' : Number(value)) : value,
  } as BasinSoilTypeRequest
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
        :model-value="String(st.uid)"
        label="Soil Type"
        :required="true"
        :options="soilTypeOptions"
        option-default="Select Soil Type"
        label-layout="stacked"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors[`soilTypes.${index}.uid`]"
        :input-attributes="{ id: `soil-type-${index}` }"
        @update:model-value="updateSoilType(index, 'uid', $event)"
      />
      <LabeledInput
        :model-value="String(st.percentage)"
        label="Percentage"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :error="errors[`soilTypes.${index}.percentage`]"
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

    <p v-if="form.soilTypes.length === 0 && errors.soilTypes" class="text-sm text-destructive">
      {{ errors.soilTypes }}
    </p>
    <p v-else-if="form.soilTypes.length === 0" class="text-sm text-gray-400 italic">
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
