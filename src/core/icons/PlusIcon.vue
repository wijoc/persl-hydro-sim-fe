<script setup lang="ts">
import { computed } from 'vue'
import type { IconProps } from '@/core/types/icon'

const props = withDefaults(defineProps<IconProps>(), {
  size: '24',
  fill: 'none',
  stroke: 'currentColor',
  className: '',
})

const tagClasses = computed(() => `${props.className}`)
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :class="tagClasses"
    :width="width || size"
    :height="height || size"
    :fill="fill"
    viewBox="0 0 24 24"
    :stroke="stroke"
  >
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
  </svg>
</template>
