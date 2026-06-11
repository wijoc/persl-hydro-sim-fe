<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  text?: string
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  text: '',
  className: '',
})

const variantClasses = computed(() => {
  const map: Record<string, string> = {
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
    primary: 'bg-primary/10 text-primary border-primary/20',
    secondary: 'bg-gray-100 text-gray-800 border-gray-200',
    accent: 'bg-accent text-accent-foreground border-accent-foreground/20',
  }
  return map[props.variant] || map.primary
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
      variantClasses,
      className,
    ]"
  >
    <slot>{{ text }}</slot>
  </span>
</template>
