<script setup lang="ts">
import { computed } from 'vue'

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
  attributes?: object
  className?: string
  /**
   * Semantic variant L pre-fills header/body/footer colors as a preset.
   * Individual color props take precedence over the variant.
   */
  variant?: Variant
  /** Background color for the card header section. Ignored if #header slot is not used. */
  headerColor?: ColorKey
  /** Background color for the card body section. */
  bodyColor?: ColorKey
  /** Background color for the card footer section. Ignored if #footer slot is not used. */
  footerColor?: ColorKey
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  bodyColor: 'white',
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

/**
 * Variant presets : defines the default header/footer colors per variant.
 * The body is always 'white' unless explicitly overridden.
 */
const variantPresets: Record<Variant, Partial<Record<'header' | 'footer', ColorKey>>> = {
  default: {},
  primary: { header: 'primary' },
  secondary: { header: 'secondary' },
  accent: { header: 'accent' },
  info: { header: 'info' },
  success: { header: 'success' },
  warning: { header: 'warning' },
  danger: { header: 'danger' },
}

/** Resolve the effective color key for a section, explicit prop > variant preset > fallback */
function resolveColor(
  section: 'header' | 'footer',
  explicit: ColorKey | undefined,
  fallback: ColorKey = 'white',
): string {
  const key = explicit ?? variantPresets[props.variant]?.[section] ?? fallback
  return colorMap[key]
}

const cardClasses = computed(() => `card ${props.className}`)

const headerClasses = computed(() => `card-header ${resolveColor('header', props.headerColor)}`)

const bodyClasses = computed(() => `card-body ${colorMap[props.bodyColor ?? 'white']}`)

const footerClasses = computed(() => `card-footer ${resolveColor('footer', props.footerColor)}`)
</script>

<template>
  <div :class="cardClasses" v-bind="attributes">
    <div :class="headerClasses" v-if="$slots.header">
      <slot name="header"></slot>
    </div>

    <div :class="bodyClasses">
      <slot name="body"></slot>
    </div>

    <div :class="footerClasses" v-if="$slots.footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>
