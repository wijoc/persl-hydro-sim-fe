<script setup lang="ts">
import BaseCheckbox from '@/core/components/atoms/BaseCheckbox.vue'

interface Props {
  modelValue?: boolean
  id?: string
  label: string
  description?: string
  disabled?: boolean
  wrapperClass?: string
  checkboxClass?: string
  labelClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  id: () => `checkbox-${Math.random().toString(36).substr(2, 9)}`,
  description: '',
  disabled: false,
  wrapperClass: '',
  checkboxClass: '',
  labelClass: '',
})

const emit = defineEmits(['update:modelValue'])

const updateValue = (val: boolean) => {
  emit('update:modelValue', val)
}
</script>

<template>
  <div class="flex items-center" :class="wrapperClass">
    <BaseCheckbox
      :id="id"
      :model-value="modelValue"
      :disabled="disabled"
      :class-name="checkboxClass"
      @update:model-value="updateValue"
    />
    <label
      :for="id"
      class="flex flex-col cursor-pointer select-none"
      :class="{ 'opacity-50 cursor-not-allowed': disabled }"
    >
      <span class="text-sm font-medium" :class="labelClass">{{ label }}</span>
      <span v-if="description" class="text-xs text-gray-500 font-light">{{ description }}</span>
    </label>
  </div>
</template>
