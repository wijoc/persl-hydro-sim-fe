<script setup lang="ts">
import { computed } from 'vue'
import { icons, type IconName } from '@/core/icons'
import type { IconProps } from '@/core/types/icon'

interface Props extends IconProps {
  name: IconName
}

const props = withDefaults(defineProps<Props>(), {
  size: 24,
})

const icon = computed(() => icons[props.name])
</script>

<template>
  <component :is="icon" v-bind="props" />
</template>
