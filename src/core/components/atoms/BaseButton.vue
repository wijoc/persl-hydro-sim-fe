<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  label?: string
  type: 'button' | 'reset' | 'submit'
  attributes?: object
  size?: 'sm' | 'md' | 'lg' | null
  className?: string
  color?:
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'warning'
    | 'info'
    | 'success'
    | 'accent'
    | 'muted'
    | 'outline-primary'
    | 'outline-secondary'
    | 'outline-danger'
    | 'outline-warning'
    | 'outline-info'
    | 'outline-success'
    | null
  icon?:
    | 'plus'
    | 'show'
    | 'search'
    | 'edit'
    | 'pencil'
    | 'delete'
    | 'trash'
    | 'location'
    | 'project'
    | 'water'
    | 'horizontal'
    | 'eye'
    | 'detail'
    | 'caret-left'
    | 'caret-right'
  iconPosition?: 'start' | 'end' | null
  iconSize?: {
    width?: number
    height?: number
  }
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  type: 'button',
  attributes: () => {
    return {}
  },
  className: '',
  color: 'primary',
  icon: undefined,
  iconPosition: null,
  iconSize: {
    width: 24,
    height: 24,
  },
})

const buttonSize = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
}

const buttonColor = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  warning: 'btn-warning',
  info: 'btn-info',
  success: 'btn-success',
  accent: 'btn-accent',
  muted: 'btn-muted',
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
    'items-center',
    'justify-center',
    'btn',
    props.size ? buttonSize[props.size] : '',
    props.color ? buttonColor[props.color] : '',
    props.className || '',
  ]
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <button :class="tagClasses" :type="type" v-bind="attributes">
    <BaseIcon
      :name="icon"
      v-if="icon && iconPosition !== 'end'"
      :width="iconSize.width"
      :height="iconSize.height"
    />
    {{ label }}
    <BaseIcon
      :name="icon"
      v-if="icon && iconPosition === 'end'"
      :width="iconSize.width"
      :height="iconSize.height"
    />
  </button>
</template>
