<script setup lang="ts">
import { computed } from 'vue'
import BaseInput from '@/core/components/atoms/BaseInput.vue'

interface Props {
  /** null shows an empty input,
   * example : an optional number that is not filled in */
  modelValue: string | number | null
  type?: 'text' | 'password' | 'email' | 'number' | 'search' | 'tel' | 'url' | 'date' | 'month' | 'year'
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | 'fit'
  inputClass?: string
  inputAttributes?: object
  wrapperClass?: string
  label: string
  labelLayout?: 'inline' | 'stacked'
  labelClass?: string
  required?: boolean
  hint?: string
  error?: string
  invalid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  wrapperClass: '',
  labelLayout: 'stacked',
  labelClass: '',
  inputClass: '',
  required: false,
  hint: '',
  error: '',
  invalid: false,
})

const wrapperClasses = computed(() => {
  if (props.labelLayout === 'stacked') {
    return `relative flex flex-col gap-2 ${props.wrapperClass}`
  }
  return `relative flex gap-1 justify-between items-center ${props.wrapperClass}`
})
const inputClasses = computed(
  () => `${props.inputClass} ${props.error || props.invalid ? 'invalid' : ''}`,
)
const labelClasses = computed(() => `text-sm font-medium text-gray-700 ${props.labelClass}`)

/* Handle input */
const emit = defineEmits(['update:modelValue'])

const handleInput = (value: string) => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div :class="wrapperClasses">
    <template v-if="props.labelLayout === 'stacked'">
      <label :class="labelClasses">
        {{ props.label }}
        <span v-if="required" class="text-destructive ml-0.5">*</span>
      </label>
    </template>
    <template v-else>
      <span :class="labelClasses">
        {{ props.label }}
        <span v-if="required" class="text-destructive ml-0.5">*</span>
      </span>
      <span :class="labelClasses"> : </span>
    </template>
    <BaseInput
      :model-value="modelValue === null ? '' : String(modelValue)"
      :type="type"
      :class-name="inputClasses"
      v-bind="inputAttributes"
      @update:model-value="handleInput"
    />
    <span v-if="error" class="absolute -bottom-[18px] left-0 text-[11px] text-destructive leading-tight">{{ error }}</span>
    <span v-else-if="hint" class="absolute -bottom-[18px] left-0 text-[11px] text-gray-400 leading-tight">{{ hint }}</span>
  </div>
</template>
