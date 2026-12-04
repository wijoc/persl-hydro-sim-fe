<script setup lang="ts">
import { computed, readonly } from 'vue'
import BaseSelect from '@/core/components/atoms/BaseSelect.vue'

interface Props {
  modelValue?: string | number | null
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | 'fit'
  inputClass?: string
  inputAttributes?: object
  wrapperClass?: string
  label: string
  labelLayout?: 'inline' | 'stacked'
  labelClass?: string
  options: Array<{ value: string | number; label: string }>
  optionDefault?: string
  required?: boolean
  readonly?: boolean
  disabled?: boolean
  error?: string
  invalid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  wrapperClass: 'w-fit',
  labelLayout: 'stacked',
  labelClass: '',
  inputClass: '',
  required: false,
  readonly: false,
  disabled: false,
  error: '',
  invalid: false,
})

const wrapperClasses = computed(() => {
  if (props.labelLayout === 'stacked') {
    return `relative flex flex-col gap-2 justify-between ${props.wrapperClass}`
  }
  return `relative flex gap-1 justify-between items-center ${props.wrapperClass}`
})
const inputClasses = computed(
  () => `${props.inputClass} ${props.error || props.invalid ? 'invalid' : ''}`,
)
const labelClasses = computed(() => `text-sm font-medium text-gray-700 ${props.labelClass}`)

/* Handle input */
const emit = defineEmits(['update:modelValue'])

const handleInput = (value: string | number) => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div :class="wrapperClasses">
    <!-- No label element (and no required mark) when the label is empty -->
    <template v-if="props.label && props.labelLayout === 'stacked'">
      <label :class="labelClasses">
        {{ props.label }}
        <span v-if="required" class="text-destructive ml-0.5">*</span>
      </label>
    </template>
    <template v-else-if="props.label">
      <span :class="labelClasses">
        {{ props.label }}
        <span v-if="required" class="text-destructive ml-0.5">*</span>
      </span>
      <span :class="labelClasses"> : </span>
    </template>
    <BaseSelect
      :model-value="props.modelValue ?? ''"
      :options="options"
      :option-default="props.optionDefault"
      :class-name="inputClasses"
      v-bind="inputAttributes"
      :attributes="{
        readonly: props.readonly,
        disabled: props.disabled,
      }"
      @update:model-value="handleInput"
    />
    <span v-if="error" class="absolute -bottom-[18px] left-0 text-[11px] text-destructive leading-tight">{{ error }}</span>
  </div>
</template>
