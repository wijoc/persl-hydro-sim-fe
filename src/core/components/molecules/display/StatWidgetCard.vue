<script setup lang="ts">
/**
 * Compact statistic tile: label, value with unit, and an optional caption.
 * `accentColor` draws a left bar, e.g. to match a chart series colour.
 * For page level KPI cards with an icon, use SummaryWidgetCard instead.
 */
interface Props {
  label: string
  value: string | number
  unit?: string
  caption?: string
  /** Any CSS colour; also used for the label. No accent bar when omitted */
  accentColor?: string
}

withDefaults(defineProps<Props>(), {
  unit: '',
  caption: '',
  accentColor: undefined,
})
</script>

<template>
  <div
    class="bg-white border border-gray-200 rounded-xl p-3.5 shadow-sm flex flex-col"
    :class="{ 'border-l-4': accentColor }"
    :style="accentColor ? { borderLeftColor: accentColor } : undefined"
  >
    <span
      class="text-[11px] font-medium"
      :class="{ 'text-gray-600': !accentColor }"
      :style="accentColor ? { color: accentColor } : undefined"
    >
      {{ label }}
    </span>
    <div class="flex items-baseline gap-1 mt-1">
      <span class="text-xl font-bold text-gray-800">{{ value }}</span>
      <span v-if="unit" class="text-xs text-gray-500">{{ unit }}</span>
    </div>
    <span v-if="caption || $slots.caption" class="text-[10px] text-gray-500 mt-1">
      <slot name="caption">{{ caption }}</slot>
    </span>
  </div>
</template>
