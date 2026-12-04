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
    :stroke="stroke"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m7.76 6.34-1.42 1.42L10.59 12l-4.25 4.24 1.42 1.42L12 13.41l4.24 4.25 1.42-1.42L13.41 12l4.25-4.24-1.42-1.42L12 10.59z"
    ></path>
  </svg>
</template>
