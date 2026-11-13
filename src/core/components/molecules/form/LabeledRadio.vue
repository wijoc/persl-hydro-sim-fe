<script setup lang="ts">
import BaseRadio from '@/core/components/atoms/BaseRadio.vue'

interface Props {
  modelValue?: string | number | boolean
  value: string | number | boolean
  name: string
  id?: string
  label: string
  description?: string
  disabled?: boolean
  wrapperClass?: string
  radioClass?: string
  labelClass?: string
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  id: () => `radio-${Math.random().toString(36).substr(2, 9)}`,
  description: '',
  disabled: false,
  wrapperClass: '',
  radioClass: '',
  labelClass: '',
  error: '',
})

const emit = defineEmits(['update:modelValue'])

const updateValue = (val: string | number | boolean) => {
  emit('update:modelValue', val)
}
</script>

<template>
  <div class="flex flex-col gap-1" :class="wrapperClass">
    <div class="flex items-center gap-3">
      <BaseRadio
        :id="id"
        :name="name"
        :value="value"
        :model-value="modelValue"
        :disabled="disabled"
        :class-name="radioClass"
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
    <span v-if="error" class="text-xs text-destructive">{{ error }}</span>
  </div>
</template>
