<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { LandUsage } from '@/modules/basin/types/basin'
import { fetchLandUsageOptions, type BasinCreateRequest } from '@/modules/basin/types/api'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

const props = defineProps<{
  form: BasinCreateRequest
}>()

const landUsageOptions = ref<Array<{ value: string; label: string }>>([])

onMounted(async () => {
  try {
    const data = await fetchLandUsageOptions()
    landUsageOptions.value = data.map((item) => ({
      value: item.uid,
      label: item.name,
    }))
  } catch (error) {
    console.error('Failed to fetch land usage options:', error)
  }
})

const emit = defineEmits(['update:form'])

const addLandUsage = () => {
  emit('update:form', {
    ...props.form,
    landUsages: [...props.form.landUsages, { name: '', percentage: '' } as unknown as LandUsage],
  })
}

const updateLandUsage = (index: number, field: 'name' | 'percentage', value: string) => {
  const newLandUsages = [...props.form.landUsages]
  newLandUsages[index] = {
    ...newLandUsages[index],
    [field]: field === 'percentage' ? (value === '' ? '' : Number(value)) : value,
  }
  emit('update:form', {
    ...props.form,
    landUsages: newLandUsages,
  })
}

const removeLandUsage = (index: number) => {
  const updated = props.form.landUsages.filter((_, i) => i !== index)
  emit('update:form', {
    ...props.form,
    landUsages: updated,
  })
}
</script>

<template>
  <div class="basin-form-dynamic">
    <div v-for="(st, index) in form.landUsages" :key="index" class="basin-form-dynamic-row">
      <LabeledSelect
        :model-value="String(st.name)"
        label="Land Use"
        :required="true"
        :options="landUsageOptions"
        option-default="Select Land Use"
        label-layout="stacked"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: `land-use-${index}` }"
        @update:model-value="updateLandUsage(index, 'name', $event)"
      />
      <LabeledInput
        :model-value="String(st.percentage)"
        label="Percentage"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: `land-usage-percentage-${index}`,
          placeholder: 'e.g. 10',
          step: '0.1',
          min: '0',
          max: '100',
        }"
        @update:model-value="updateLandUsage(index, 'percentage', $event)"
      />
      <div class="basin-form-dynamic-add-action">
        <BaseButton
          icon="delete"
          color="outline-danger"
          size="sm"
          :attributes="{ title: `Remove Land Usage ${index + 1}` }"
          @click.prevent="removeLandUsage(index)"
        />
      </div>
    </div>

    <p v-if="form.landUsages.length === 0" class="text-sm text-gray-400 italic">
      No Land Usage added yet.
    </p>

    <div>
      <BaseButton
        label="Add Land Usage"
        icon="plus"
        color="accent"
        size="sm"
        :attributes="{ id: 'btn-add-land-usage' }"
        @click.prevent="addLandUsage"
      />
    </div>
  </div>
</template>

<style scoped></style>
