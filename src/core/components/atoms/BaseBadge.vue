<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?:
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'primary'
    | 'secondary'
    | 'accent'
    | 'queue'
    | 'validation'
    | 'review'
    | 'draft'
    | 'archived'
    | 'category-1'
    | 'category-2'
    | 'category-3'
    | 'category-4'
    | 'category-5'
    | 'category-6'
    | 'category-7'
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
    queue: 'bg-queue text-queue-foreground border-queue-foreground/20',
    validation: 'bg-validation text-validation-foreground border-validation-foreground/20',
    review: 'bg-review text-review-foreground border-review-foreground/20',
    draft: 'bg-draft text-draft-foreground border-draft-foreground/20',
    archived: 'bg-archived text-archived-foreground border-archived-foreground/20',
    'category-1': 'bg-category-1 text-category-1-foreground border-category-1-foreground/20',
    'category-2': 'bg-category-2 text-category-2-foreground border-category-2-foreground/20',
    'category-3': 'bg-category-3 text-category-3-foreground border-category-3-foreground/20',
    'category-4': 'bg-category-4 text-category-4-foreground border-category-4-foreground/20',
    'category-5': 'bg-category-5 text-category-5-foreground border-category-5-foreground/20',
    'category-6': 'bg-category-6 text-category-6-foreground border-category-6-foreground/20',
    'category-7': 'bg-category-7 text-category-7-foreground border-category-7-foreground/20',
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
