<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import type { IconName } from '@/core/icons'

interface Props {
  navigation: {
    label: string
    path: string
    icon: IconName
  }
  /** Icon only when true, the label moves to the tooltip */
  collapsed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
})

const route = useRoute()

/**
 * Active on the menu's own page and all its sub pages,
 * e.g. "Basins" stays active on /basins/create and /basins/123/edit.
 * The dashboard ("/") only matches itself, otherwise it would match every page.
 */
const isActive = computed(() => {
  const menuPath = props.navigation.path
  const currentPath = route.path

  if (menuPath === '/') {
    return currentPath === '/'
  }

  return currentPath === menuPath || currentPath.startsWith(menuPath + '/')
})
</script>

<template>
  <router-link
    :to="props.navigation.path"
    class="sidebar-menu"
    :class="{ active: isActive }"
    :aria-current="isActive ? 'page' : undefined"
    :title="props.collapsed ? props.navigation.label : undefined"
    :aria-label="props.collapsed ? props.navigation.label : undefined"
  >
    <div class="flex items-center gap-2">
      <BaseIcon :name="props.navigation.icon" />
      <span v-if="!props.collapsed" class="whitespace-nowrap">{{ props.navigation.label }}</span>
    </div>
  </router-link>
</template>
