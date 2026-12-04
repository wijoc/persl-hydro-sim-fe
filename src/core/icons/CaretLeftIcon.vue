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
      d="m14.76 6.09-6.11 5.35c-.34.3-.34.83 0 1.13l6.11 5.35c.48.42 1.24.08 1.24-.56V6.65c0-.64-.76-.99-1.24-.56"
    ></path>
  </svg>
</template>
