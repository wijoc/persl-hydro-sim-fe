<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: string
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | 'fit'
  className?: string
  rows?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  attributes: () => {
    return {
      id: 'textarea-id',
      placeholder: 'Enter text',
      disabled: false,
      readonly: false,
    }
  },
  size: 'fit',
  className: '',
  rows: 3,
})

const sizeClasses = {
  sm: 'form-control-sm',
  md: '',
  lg: 'form-control-lg',
  fit: 'w-fit',
}

const tagClasses = computed(() => `form-control ${sizeClasses[props.size]} ${props.className}`)

const emit = defineEmits(['update:modelValue'])

const handleInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}
</script>

<template>
  <textarea
    :value="modelValue"
    :rows="rows"
    :class="tagClasses"
    v-bind="attributes"
    @input="handleInput"
  />
</template>
