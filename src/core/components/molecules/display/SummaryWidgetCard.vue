<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'

type ColorKey =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'warning'
  | 'info'
  | 'success'
  | 'accent'
  | 'white'

type Variant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'

interface Props {
  title: string
  icon?:
    | 'plus'
    | 'show'
    | 'search'
    | 'edit'
    | 'delete'
    | 'location'
    | 'project'
    | 'horizontal-distribute-center'
    | 'water'
  variant?: Variant
  /** Background color for the icon section. Ignored if icon is not provided. */
  iconColor?: ColorKey
  attributes?: object
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  variant: 'default',
  className: '',
  attributes: () => ({ id: 'card-id' }),
})

const colorMap: Record<ColorKey, string> = {
  primary: 'bg-primary text-primary-foreground',
  secondary: 'bg-secondary text-white',
  info: 'bg-info text-white',
  success: 'bg-success text-white',
  warning: 'bg-warning text-white',
  danger: 'bg-destructive text-destructive-foreground',
  accent: 'bg-accent text-accent-foreground',
  white: 'bg-white',
}

const variantPresets: Record<Variant, Partial<Record<'icon', ColorKey>>> = {
  default: {},
  primary: { icon: 'primary' },
  secondary: { icon: 'secondary' },
  accent: { icon: 'accent' },
  info: { icon: 'info' },
  success: { icon: 'success' },
  warning: { icon: 'warning' },
  danger: { icon: 'danger' },
}

/** Resolve the effective color key for a section, explicit prop > variant preset > fallback */
function resolveColor(
  section: 'icon',
  explicit: ColorKey | undefined,
  fallback: ColorKey = 'white',
): string {
  const key = explicit ?? variantPresets[props.variant]?.[section] ?? fallback
  return colorMap[key]
}

const iconClasses = computed(
  () =>
    `w-fit h-fit flex items-center justify-center p-2 rounded ${resolveColor('icon', props.iconColor)}`,
)
</script>

<template>
  <Card :class="className" :attributes="attributes">
    <template #body>
      <div class="summary-widget-card flex justify-between items-center gap-1 px-2 pt-2">
        <div class="summary-widget-card-content flex flex-col gap-1 w-10/12">
          <p class="summary-widget-card-title font-light text-sm">{{ title }}</p>
          <p class="summary-widget-card-value font-bold">
            <slot name="value"></slot>
          </p>
        </div>
        <div class="summary-widget-card-icon w-2/12 flex items-center justify-center" v-if="icon">
          <div :class="iconClasses">
            <BaseIcon :name="icon" size="lg" />
          </div>
        </div>
      </div>
      <div v-if="$slots.description" class="summary-widget-card-description px-2 pb-2 mt-1">
        <slot name="description"></slot>
      </div>
    </template>
  </Card>
</template>
