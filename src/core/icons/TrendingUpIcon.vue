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
    xmlns="http://www.w3.org/2000/svg"
    :class="tagClasses"
    :width="width || size"
    :height="height || size"
    :fill="fill"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M18.29 9.29 15 12.58l-4.29-4.29a.996.996 0 0 0-1.41 0l-7 7 1.41 1.41L10 10.41l4.29 4.29c.39.39 1.02.39 1.41 0l4-4 2.29 2.29v-6h-6l2.29 2.29Z"
    ></path>
  </svg>
</template>
