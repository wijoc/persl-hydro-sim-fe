<script setup lang="ts">
import { computed } from 'vue'
import BaseCheckbox from '@/core/components/atoms/BaseCheckbox.vue'

interface Props {
  modelValue?: boolean
  id?: string
  label: string
  description?: string
  disabled?: boolean
  wrapperClass?: string
  checkboxClass?: string
  labelWrapperClass?: string
  labelClass?: string
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  id: () => `checkbox-${Math.random().toString(36).substr(2, 9)}`,
  description: '',
  disabled: false,
  wrapperClass: '',
  checkboxClass: '',
  labelWrapperClass: '',
  labelClass: '',
  error: '',
})

const computedLabelWrapperClass = computed(() => [
  'flex flex-col cursor-pointer select-none',
  { 'opacity-50 cursor-not-allowed': props.disabled },
  props.labelWrapperClass
])

const computedLabelClass = computed(() => [
  'text-sm font-medium',
  props.labelClass
])

const emit = defineEmits(['update:modelValue'])

const updateValue = (val: boolean) => {
  emit('update:modelValue', val)
}
</script>

<template>
  <div class="flex flex-col gap-1" :class="wrapperClass">
    <div class="flex items-center gap-3">
      <BaseCheckbox
        :id="id"
        :model-value="modelValue"
        :disabled="disabled"
        :class-name="checkboxClass"
        @update:model-value="updateValue"
      />
      <label
        :for="id"
        :class="computedLabelWrapperClass"
      >
        <span :class="computedLabelClass">{{ label }}</span>
        <span v-if="description" class="text-xs text-gray-500 font-light">{{ description }}</span>
      </label>
    </div>
    <span v-if="error" class="text-xs text-destructive">{{ error }}</span>
  </div>
</template>
