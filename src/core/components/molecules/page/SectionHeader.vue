<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import type { IconName } from '@/core/icons'

export type SectionHeaderVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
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

interface Props {
  title: string
  description?: string
  icon?: IconName
  variant?: SectionHeaderVariant
  badgeText?: string
  badgeVariant?: SectionHeaderVariant
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  className: '',
})

const effectiveBadgeVariant = computed(() => props.badgeVariant || props.variant)

const iconBoxClasses = computed(() => {
  const map: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    info: 'bg-info/10 text-info',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-destructive/10 text-destructive',
    accent: 'bg-accent text-accent-foreground',
    queue: 'bg-queue/10 text-queue',
    validation: 'bg-validation/10 text-validation',
    review: 'bg-review/10 text-review',
    draft: 'bg-draft/10 text-draft',
    archived: 'bg-archived/10 text-archived',
    'category-1': 'bg-category-1/10 text-category-1',
    'category-2': 'bg-category-2/10 text-category-2',
    'category-3': 'bg-category-3/10 text-category-3',
    'category-4': 'bg-category-4/10 text-category-4',
    'category-5': 'bg-category-5/10 text-category-5',
    'category-6': 'bg-category-6/10 text-category-6',
    'category-7': 'bg-category-7/10 text-category-7',
  }
  return map[props.variant] || map.primary
})
</script>

<template>
  <div
    :class="[
      'flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200/80',
      className,
    ]"
  >
    <div class="flex items-center gap-3">
      <!-- Optional Icon Box -->
      <div
        v-if="icon || $slots.icon"
        :class="['w-9 h-9 rounded-lg flex items-center justify-center shrink-0', iconBoxClasses]"
      >
        <slot name="icon">
          <BaseIcon v-if="icon" :name="icon" :size="20" />
        </slot>
      </div>

      <div class="flex flex-col">
        <div class="flex items-center gap-2">
          <h2 class="text-base font-bold text-gray-900 tracking-tight">{{ title }}</h2>
          <BaseBadge
            v-if="badgeText"
            :text="badgeText"
            :variant="effectiveBadgeVariant"
          />
          <slot name="badge" />
        </div>
        <p v-if="description" class="text-xs text-gray-500 font-normal mt-0.5">
          {{ description }}
        </p>
      </div>
    </div>

    <div v-if="$slots.actions" class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
