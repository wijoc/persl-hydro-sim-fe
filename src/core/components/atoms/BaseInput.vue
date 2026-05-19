<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: string
  type?: 'text' | 'password' | 'email' | 'number' | 'search' | 'tel' | 'url'
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | 'fit'
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  attributes: () => {
    return {
      id: 'input-id',
      type: 'text',
      placeholder: 'Enter text',
      disabled: false,
      readonly: false,
    }
  },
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
</script>

<template>
  <input :value="modelValue" :type="type" :class="tagClasses" v-bind="attributes" />
</template>
