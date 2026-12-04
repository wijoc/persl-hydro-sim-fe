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
      d="M20 4h-8.59L10 2.59C9.62 2.21 9.12 2 8.59 2H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 14H4V6h10v2h2V6h4z"
    ></path>
    <path d="M14 10v6h4V8h-2v2zm3 3v2h-2v-2z"></path>
  </svg>
</template>
