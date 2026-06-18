<script setup lang="ts">
import type { BasinForm, Coordinate } from '@/modules/basin/types/basin'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

const props = defineProps<{
  form: BasinForm
}>()

const emit = defineEmits(['update:form'])

const addPolygon = () => {
  emit('update:form', {
    ...props.form,
    polygons: [...props.form.polygons, { latitude: '', longitude: '' } as unknown as Coordinate],
  })
}

const updatePolygon = (index: number, field: 'latitude' | 'longitude', value: string) => {
  const newPolygons = [...props.form.polygons]
  newPolygons[index] = {
    ...newPolygons[index],
    [field]: value === '' ? '' : Number(value),
  }
  emit('update:form', {
    ...props.form,
    polygons: newPolygons,
  })
}

const removePolygon = (index: number) => {
  const updated = props.form.polygons.filter((_, i) => i !== index)
  emit('update:form', {
    ...props.form,
    polygons: updated,
  })
}
</script>

<template>
  <div class="basin-form-dynamic">
    <div v-for="(coord, index) in form.polygons" :key="index" class="basin-form-dynamic-row">
      <LabeledInput
        :model-value="String(coord.latitude)"
        label="Latitude"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{ id: `polygon-lat-${index}`, placeholder: 'e.g. -6.2088', step: 'any' }"
        @update:model-value="updatePolygon(index, 'latitude', $event)"
      />
      <LabeledInput
        :model-value="String(coord.longitude)"
        label="Longitude"
        type="number"
        wrapper-class="form-field"
        input-class="w-full"
        :input-attributes="{
          id: `polygon-long-${index}`,
          placeholder: 'e.g. 106.8456',
          step: 'any',
        }"
        @update:model-value="updatePolygon(index, 'longitude', $event)"
      />
      <div class="basin-form-dynamic-add-action">
        <BaseButton
          icon="delete"
          color="outline-danger"
          size="sm"
          :attributes="{ title: `Remove point ${index + 1}` }"
          @click.prevent="removePolygon(index)"
        />
      </div>
    </div>

    <p v-if="form.polygons.length === 0" class="text-sm text-gray-400 italic">
      No polygon points added yet. Add at least one coordinate below.
    </p>

    <div>
      <BaseButton
        label="Add Point"
        icon="plus"
        color="accent"
        size="sm"
        :attributes="{ id: 'btn-add-polygon' }"
        @click.prevent="addPolygon"
      />
    </div>
  </div>
</template>

<style scoped></style>
