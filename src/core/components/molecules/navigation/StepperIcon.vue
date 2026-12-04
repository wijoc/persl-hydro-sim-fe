<script setup lang="ts">
import { computed } from 'vue'

import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import type { IconName } from '@/core/icons'

interface Props {
  divider: boolean
  icon?: IconName
  text?: string
  size?: number
  active?: boolean
  completed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 32,
  active: false,
  completed: false,
  divider: false,
})

const tagClasses = computed(
  () =>
    `w-12 h-12 rounded-full flex items-center justify-center ${props.active || props.completed ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}`,
)
</script>

<template>
  <div class="flex flex-col items-center flex-shrink-0 w-24" v-if="!divider">
    <div :class="tagClasses">
      <BaseIcon v-if="props.icon" :name="props.icon" :size="props.size" />
    </div>
    <div class="mt-4 text-sm font-semibold text-center whitespace-nowrap">
      {{ props.text }}
    </div>
  </div>
  <div class="flex-1 h-0.75 mt-6 mx-3 bg-gray-200" v-else></div>
</template>
