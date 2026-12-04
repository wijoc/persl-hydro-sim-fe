<script setup lang="ts">
import { RouterLink } from 'vue-router'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import type { IconName } from '@/core/icons'

interface Props {
  icon?: IconName
  text?: string
  path: string
}

const props = withDefaults(defineProps<Props>(), {
  icon: 'chevron-left',
  text: 'Back',
  path: '/dashboard',
})
</script>

<template>
  <router-link :to="path" class="page-navigation flex gap-2 cursor-pointer">
    <BaseIcon :name="icon" />
    <span>{{ text }}</span>
  </router-link>
</template>
