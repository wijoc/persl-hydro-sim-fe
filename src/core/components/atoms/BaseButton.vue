<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  label?: string
  type: 'button' | 'reset' | 'submit'
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | null
  className?: string
  colour?:
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'warning'
    | 'info'
    | 'success'
    | 'outline-primary'
    | 'outline-secondary'
    | 'outline-danger'
    | 'outline-warning'
    | 'outline-info'
    | 'outline-success'
    | null
  icon?: 'plus' | 'show' | 'search' | 'edit' | 'delete'
  iconPosition?: 'start' | 'end' | null
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  type: 'button',
  attributes: () => {
    return {}
  },
  className: '',
  colour: 'primary',
  icon: undefined,
  iconPosition: null,
})

const buttonSize = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
}

const buttonColour = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  warning: 'btn-warning',
  info: 'btn-info',
  success: 'btn-success',
  accent: 'btn-accent',
  'outline-primary': 'btn-outline-primary',
  'outline-secondary': 'btn-outline-secondary',
  'outline-danger': 'btn-outline-danger',
  'outline-warning': 'btn-outline-warning',
  'outline-info': 'btn-outline-info',
  'outline-success': 'btn-outline-success',
}

const tagClasses = computed(() =>
  [
    'flex',
    'flex-row',
    'gap-2',
    'btn',
    props.size ? buttonSize[props.size] : '',
    props.colour ? buttonColour[props.colour] : '',
    props.className || '',
  ]
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <button :class="tagClasses" :type="type" v-bind="attributes">
    <BaseIcon :name="icon" v-if="icon && iconPosition !== 'end'" />
    {{ label }}
    <BaseIcon :name="icon" v-if="icon && iconPosition === 'end'" />
  </button>
</template>
