<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: string
  min?: string
  max?: string
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | 'fit'
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  attributes: () => ({}),
  size: 'fit',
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

const handleInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <input
    :value="modelValue"
    type="date"
    :min="min"
    :max="max"
    :class="tagClasses"
    v-bind="attributes"
    @input="handleInput"
  />
</template>
