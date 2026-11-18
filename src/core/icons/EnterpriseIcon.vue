<script setup lang="ts">
import { computed } from 'vue'
import type { IconProps } from '@/core/types/icon'

const props = withDefaults(defineProps<IconProps>(), {
  size: '24',
  fill: 'currentColor',
  className: '',
})

const tagClasses = computed(() => `${props.className}`)
</script>

<template>
  <svg
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width || size"
    :height="height || size"
    :fill="fill"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M21 6h-4V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v3.38L2.11 9.83A2 2 0 0 0 1 11.62V21c0 .55.45 1 1 1h20c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2m0 14H7v-8.01L5 13v7H3v-8.38L8.45 8.9A1 1 0 0 0 9 8.01v-4h6v3c0 .55.45 1 1 1h5v12Z"
    ></path>
    <path d="M11 10h2v2h-2zm0 4h2v2h-2zm0-8h2v2h-2zm6 8h2v2h-2zm0-4h2v2h-2z"></path>
  </svg>
</template>
