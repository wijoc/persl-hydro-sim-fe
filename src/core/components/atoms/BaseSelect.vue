<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: string | number | Array<string | number>
  options: Array<{ value: string | number; label: string }>
  optionDefault?: string
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | 'fit'
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  attributes: () => {
    return {
      id: 'select-id',
      invalid: false,
      multiple: false,
      disabled: false,
      readonly: false,
      placeholder: 'Select Option',
    }
  },
  size: 'fit',
  options: () => {
    return []
  },
  optionDefault: () => {
    return 'Select Option'
  },
  className: '',
})

const sizeClasses = {
  sm: 'form-control-sm',
  md: '',
  lg: 'form-control-lg',
  fit: 'w-fit',
}

const tagClasses = computed(() => `form-control ${sizeClasses[props.size]} ${props.className}`)

const emit = defineEmits(['update:modelValue'])

const handleChange = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <select :class="`${tagClasses}`" v-bind="attributes" :value="modelValue" @change="handleChange">
    <option value="" style="color: rgba(0, 0, 0, 0.2)" disabled selected data-default>
      {{ optionDefault }}
    </option>
    <option v-for="(option, index) in props.options" :key="index" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>
