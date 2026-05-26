<script setup lang="ts">
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  navigation: {
    label: string
    path: string
    icon: string
  }
}

const props = defineProps<Props>()
</script>

<template>
  <router-link :to="navigation.path" class="sidebar-menu">
    <div class="flex items-center gap-2">
      <BaseIcon :name="navigation.icon" />
      <span>{{ navigation.label }}</span>
    </div>
  </router-link>
</template>
